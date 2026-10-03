import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getProtectionScore = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM protection_scores WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 1', [req.params.shipmentId]) as any;
    if (!rows.length) return res.json({ success: true, data: { overall_score: 100 } });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const getProtectionHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT overall_score, recorded_at FROM protection_scores WHERE shipment_id = ? ORDER BY recorded_at ASC', [req.params.shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};
