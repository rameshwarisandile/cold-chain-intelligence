import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const analyzeRootCause = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const { anomalyId } = req.body;
    
    // Simulated correlation logic
    const possibleCauses = [
      { cause: 'Door opened allowing warm air ingress', confidence: 85, evidence: 'Door event detected 3 mins before anomaly' },
      { cause: 'Reefer cooling system interruption', confidence: 40, evidence: 'Reefer status changed to standby' },
      { cause: 'High ambient temperature in transit area', confidence: 15, evidence: 'GPS correlates with high temp zone' }
    ];
    
    const [result] = await pool.execute(
      'INSERT INTO root_cause_analysis (shipment_id, anomaly_id, possible_causes, status, analyzed_at) VALUES (?, ?, ?, "draft", NOW())',
      [shipmentId, anomalyId || null, JSON.stringify(possibleCauses)]
    );
    
    res.json({ success: true, data: { id: (result as any).insertId, causes: possibleCauses } });
  } catch (error) { next(error); }
};

export const getRootCauseAnalyses = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM root_cause_analysis WHERE shipment_id = ? ORDER BY analyzed_at DESC', [req.params.shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getRootCauseById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM root_cause_analysis WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const updateRootCauseStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE root_cause_analysis SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (error) { next(error); }
};
