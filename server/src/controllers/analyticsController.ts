import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getShipmentVolume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate } = req.query;
    let query = 'SELECT DATE(created_at) as date, COUNT(*) as count FROM shipments';
    const params: string[] = [];
    if (typeof startDate === 'string' && typeof endDate === 'string') {
      query += ' WHERE created_at BETWEEN ? AND ?';
      params.push(startDate, endDate);
    }
    query += ' GROUP BY DATE(created_at) ORDER BY date ASC';
    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getRiskDistribution = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT risk_level, COUNT(*) as count FROM risk_predictions GROUP BY risk_level');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getTemperatureBreaches = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT DATE(recorded_at) as date, COUNT(*) as count FROM temperature_readings WHERE is_anomaly = true GROUP BY DATE(recorded_at) ORDER BY date ASC');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getIncidentStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT incident_type, COUNT(*) as count FROM incidents GROUP BY incident_type');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getProtectionScores = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT DATE(recorded_at) as date, AVG(overall_score) as avg_score FROM protection_scores GROUP BY DATE(recorded_at) ORDER BY date ASC');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getLossTrends = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      'SELECT DATE(i.created_at) as date, SUM(d.estimated_loss_value) as total_loss FROM damage_records d JOIN incidents i ON d.incident_id = i.id GROUP BY DATE(i.created_at) ORDER BY date ASC'
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};
