import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getRescueActions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM rescue_actions WHERE shipment_id = ? ORDER BY created_at DESC', [req.params.shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createRescueAction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, title, action_type, description, assigned_to, priority = 'medium', deadline, instructions, evidence_required } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO rescue_actions (shipment_id, title, description, priority, assigned_to, deadline, instructions, evidence_required, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, "assigned", ?)',
      [shipment_id, title || action_type || 'Rescue action', description, priority, assigned_to || null, deadline || null, instructions || null, evidence_required || false, req.user!.userId]
    );
    res.status(201).json({ success: true, actionId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const updateActionStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE rescue_actions SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (error) { next(error); }
};

export const verifyAction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { comment, evidence_file, status = 'approved' } = req.body;
    await pool.execute('UPDATE rescue_actions SET status = "verified", completed_at = COALESCE(completed_at, NOW()) WHERE id = ?', [req.params.id]);
    await pool.execute(
      'INSERT INTO action_verification (action_id, verified_by, comment, evidence_file, status) VALUES (?, ?, ?, ?, ?)',
      [req.params.id, req.user!.userId, comment || null, evidence_file || null, status]
    );
    res.json({ success: true, message: 'Action verified' });
  } catch (error) { next(error); }
};

export const getActionById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM rescue_actions WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const getAllActions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT ra.*, s.shipment_code, u.full_name AS assigned_name
       FROM rescue_actions ra
       LEFT JOIN shipments s ON ra.shipment_id = s.id
       LEFT JOIN users u ON ra.assigned_to = u.id
       ORDER BY ra.created_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getRecommendedActions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const recommendations = ['Verify reefer operation', 'Check door seal', 'Contact driver', 'Inspect cargo', 'Move to nearest cold storage'];
    res.json({ success: true, data: recommendations });
  } catch (error) { next(error); }
};

export const startRescueMode = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    await pool.execute('UPDATE shipments SET status = "at_risk" WHERE id = ?', [shipmentId]);
    
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, description, event_time) VALUES (?, "rescue_started", "Rescue mode initiated", NOW())',
      [shipmentId]
    );
    
    // Auto-create initial actions based on recommendations
    const recommendations = ['Verify reefer operation', 'Contact driver'];
    for (const rec of recommendations) {
      await pool.execute(
        'INSERT INTO rescue_actions (shipment_id, title, description, priority, status, created_by) VALUES (?, ?, ?, "high", "assigned", ?)',
        [shipmentId, rec, rec, req.user!.userId]
      );
    }
    
    res.json({ success: true, message: 'Rescue mode started' });
  } catch (error) { next(error); }
};
