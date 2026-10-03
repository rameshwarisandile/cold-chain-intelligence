import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getEscalations = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT e.*, s.shipment_code, a.title AS alert_title,
              fu.full_name AS from_name, tu.full_name AS to_name
       FROM escalations e
       JOIN shipments s ON e.shipment_id = s.id
       LEFT JOIN alerts a ON e.alert_id = a.id
       LEFT JOIN users fu ON e.from_user_id = fu.id
       JOIN users tu ON e.to_user_id = tu.id
       ORDER BY e.escalated_at DESC`
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createEscalation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, alert_id, to_user_id, reason, level = 1 } = req.body;
    if (!shipment_id || !to_user_id || !reason) {
      return res.status(400).json({ success: false, message: 'Shipment, recipient, and reason are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO escalations (shipment_id, alert_id, from_user_id, to_user_id, reason, level) VALUES (?, ?, ?, ?, ?, ?)',
      [shipment_id, alert_id || null, req.user!.userId, to_user_id, reason, level]
    );
    res.status(201).json({ success: true, escalationId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const updateEscalationStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    if (!['pending', 'acknowledged', 'resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid escalation status' });
    }
    await pool.execute(
      'UPDATE escalations SET status = ?, resolved_at = IF(? = "resolved", NOW(), resolved_at) WHERE id = ?',
      [status, status, req.params.id]
    );
    res.json({ success: true, message: 'Escalation updated' });
  } catch (error) { next(error); }
};
