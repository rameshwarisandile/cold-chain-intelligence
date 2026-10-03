import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM evidence ORDER BY created_at DESC LIMIT 50');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getEvidenceChain = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT e.*, i.incident_code, a.type as alert_type
       FROM evidence e
       LEFT JOIN incidents i ON e.incident_id = i.id
       LEFT JOIN alerts a ON e.alert_id = a.id
       WHERE e.shipment_id = ? ORDER BY e.created_at ASC`,
      [req.params.shipmentId]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, incident_id, alert_id, evidence_type, file_url, description } = req.body;
    const evidence_code = `EVD-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const [result] = await pool.execute(
      'INSERT INTO evidence (evidence_code, shipment_id, incident_id, alert_id, evidence_type, file_url, description, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [evidence_code, shipment_id, incident_id || null, alert_id || null, evidence_type, file_url, description, req.user!.userId]
    );
    
    res.status(201).json({ success: true, evidenceId: (result as any).insertId, evidence_code });
  } catch (error) { next(error); }
};

export const verifyEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE evidence SET is_verified = true, verified_by = ?, verified_at = NOW() WHERE id = ?', [req.user!.userId, req.params.id]);
    res.json({ success: true, message: 'Evidence verified' });
  } catch (error) { next(error); }
};

export const deleteEvidence = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('DELETE FROM evidence WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Evidence deleted' });
  } catch (error) { next(error); }
};
