import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getAnomalies = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM anomalies ORDER BY detected_at DESC LIMIT 100');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getAnomalyById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM anomalies WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const updateAnomalyStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE anomalies SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, message: 'Status updated' });
  } catch (error) { next(error); }
};

export const detectAndStoreAnomalies = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    const [readings] = await pool.execute(
      'SELECT id, value FROM temperature_readings WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 100',
      [shipmentId]
    ) as any;
    
    if (readings.length < 2) return res.json({ success: true, data: [] });
    
    const sum = readings.reduce((a: any, b: any) => a + b.value, 0);
    const mean = sum / readings.length;
    const variance = readings.reduce((a: any, b: any) => a + Math.pow(b.value - mean, 2), 0) / readings.length;
    const stdDev = Math.sqrt(variance);
    
    const [[shipment]] = await pool.execute('SELECT temp_min, temp_max FROM shipments WHERE id = ?', [shipmentId]) as any;
    
    const newAnomalies = [];
    for (const r of readings) {
      const zScore = Math.abs((r.value - mean) / (stdDev || 1));
      if (zScore > 2.5 || r.value < shipment.temp_min || r.value > shipment.temp_max) {
        await pool.execute('UPDATE temperature_readings SET is_anomaly = true WHERE id = ?', [r.id]);
        
        const [existing] = await pool.execute(
          'SELECT id FROM anomalies WHERE shipment_id = ? AND metric_type = "temperature" AND observed_value = ? AND detected_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)',
          [shipmentId, r.value]
        ) as any;
        if (existing.length === 0) {
          const [result] = await pool.execute(
            'INSERT INTO anomalies (shipment_id, metric_type, severity, observed_value, expected_value, deviation, confidence_score, description, status, detected_at) VALUES (?, "temperature", ?, ?, ?, ?, ?, ?, "open", NOW())',
            [shipmentId, r.value > shipment.temp_max + 2 ? 'critical' : 'high', r.value, shipment.temp_max, r.value - shipment.temp_max, Math.min(99, 70 + zScore * 5), `Temperature anomaly detected: ${r.value}°C`]
          );
          const anomalyId = (result as any).insertId;
          
          await pool.execute(
            'INSERT INTO alerts (shipment_id, alert_type, severity, title, description, triggered_value, threshold_value, status) VALUES (?, "temperature_breach", "critical", "Temperature breach", ?, ?, ?, "new")',
            [shipmentId, `Temperature anomaly detected: ${r.value}°C`, r.value, shipment.temp_max]
          );
          
          newAnomalies.push({ id: anomalyId, value: r.value });
        }
      }
    }
    
    res.json({ success: true, data: newAnomalies });
  } catch (error) { next(error); }
};
