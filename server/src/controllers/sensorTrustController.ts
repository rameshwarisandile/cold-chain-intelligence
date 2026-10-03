import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getSensorTrust = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM sensor_trust WHERE shipment_id = ?', [req.params.shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const evaluateSensorTrust = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    // Simulated evaluation
    const trust_score = Math.floor(Math.random() * 20) + 80; // 80-100
    let trust_level = 'trusted';
    if (trust_score < 50) trust_level = 'suspicious';
    else if (trust_score < 80) trust_level = 'review';
    
    const details = JSON.stringify({
      missing_readings: 0,
      duplicate_readings: 0,
      impossible_changes: 0,
      update_frequency_ok: true
    });
    
    await pool.execute(
      'INSERT INTO sensor_trust (shipment_id, sensor_type, trust_score, trust_level, details_json) VALUES (?, "temperature", ?, ?, ?) ON DUPLICATE KEY UPDATE trust_score=?, trust_level=?, details_json=?',
      [shipmentId, trust_score, trust_level, details, trust_score, trust_level, details]
    );
    
    res.json({ success: true, data: { trust_score, trust_level } });
  } catch (error) { next(error); }
};
