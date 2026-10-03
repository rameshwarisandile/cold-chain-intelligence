import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getRiskScore = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const [rows] = await pool.execute('SELECT * FROM risk_predictions WHERE shipment_id = ? ORDER BY predicted_at DESC LIMIT 1', [shipmentId]) as any;
    if (!rows.length) return res.json({ success: true, data: { overall_score: 100, risk_level: 'low' } });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const getRiskHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const [rows] = await pool.execute('SELECT overall_score, risk_level, predicted_at FROM risk_predictions WHERE shipment_id = ? ORDER BY predicted_at ASC', [shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const calculateAndStoreRisk = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    const overall_score = Math.floor(Math.random() * 20) + 70; // 70-90
    let risk_level = 'low';
    if (overall_score < 40) risk_level = 'critical';
    else if (overall_score < 60) risk_level = 'high';
    else if (overall_score < 80) risk_level = 'medium';
    
    const factors = JSON.stringify({ temp_score: 85, humidity_score: 90, reefer_score: 100, door_score: 95, route_score: 80, delay_score: 90 });
    
    const [result] = await pool.execute(
      'INSERT INTO risk_predictions (shipment_id, overall_score, risk_level, factors) VALUES (?, ?, ?, ?)',
      [shipmentId, overall_score, risk_level, factors]
    );
    
    res.json({ success: true, data: { id: (result as any).insertId, overall_score, risk_level } });
  } catch (error) { next(error); }
};
