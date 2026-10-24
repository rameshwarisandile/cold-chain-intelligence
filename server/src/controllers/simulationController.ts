import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const runWhatIfSimulation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { temp_increase, delay_hours, door_open_minutes, reefer_efficiency } = req.body;
    
    // Simulate what-if scenario (no DB write)
    const risk_increase = (temp_increase * 2) + (delay_hours * 5) + (door_open_minutes * 1.5) - ((reefer_efficiency - 80) * 0.5);
    const recovery_time_estimate = (temp_increase * 1.2) + (door_open_minutes * 0.5);
    const affected_quantity_percentage = Math.min(100, Math.max(0, risk_increase / 2));
    const loss_exposure_estimate = affected_quantity_percentage * 1000; // Fake unit value
    
    res.json({
      success: true,
      data: {
        type: 'simulation_estimate',
        risk_increase: Math.max(0, risk_increase),
        recovery_time_estimate: Math.max(0, recovery_time_estimate),
        affected_quantity_percentage,
        loss_exposure_estimate
      }
    });
  } catch (error) { next(error); }
};

export const startDemoSimulation = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const sessionId = `SIM-${Date.now()}`;
    
    // In a real app, this would start a background worker or cron job.
    // Here we just return the session ID.
    res.json({ success: true, sessionId, message: 'Simulation started in background (mock)' });
  } catch (error) { next(error); }
};

export const triggerAnomalyScenario = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    const [[shipment]] = await pool.execute('SELECT temp_min, temp_max FROM shipments WHERE id = ?', [shipmentId]) as any;
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    const safeMaximum = Number(shipment.temp_max ?? 8);
    const spikeTemp = safeMaximum + 0.6;
    
    // Insert reading
    await pool.execute('INSERT INTO temperature_readings (shipment_id, value, is_anomaly, recorded_at) VALUES (?, ?, true, NOW())', [shipmentId, spikeTemp]);
    
    // Create anomaly
    const [anomResult] = await pool.execute(
      'INSERT INTO anomalies (shipment_id, metric_type, severity, observed_value, expected_value, deviation, confidence_score, description, status, detected_at) VALUES (?, "temperature", "critical", ?, ?, ?, 98, ?, "open", NOW())',
      [shipmentId, spikeTemp, safeMaximum, spikeTemp - safeMaximum, `Temperature breach detected at ${spikeTemp.toFixed(1)}°C`]
    );
    const anomalyId = (anomResult as any).insertId;
    
    // Create alert
    const [alertResult] = await pool.execute(
      'INSERT INTO alerts (shipment_id, alert_type, severity, title, description, triggered_value, threshold_value, status) VALUES (?, "temperature_breach", "critical", "Critical temperature breach", ?, ?, ?, "new")',
      [shipmentId, `Critical temperature breach: ${spikeTemp.toFixed(1)}°C`, spikeTemp, safeMaximum]
    );
    const alertId = (alertResult as any).insertId;
    
    // Add timeline
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, event_title, description, event_time) VALUES (?, "anomaly_triggered", "Temperature breach detected", "Demo telemetry triggered a temperature breach", NOW())',
      [shipmentId]
    );
    await pool.execute('UPDATE shipments SET status = "at_risk", current_temp = ? WHERE id = ?', [spikeTemp, shipmentId]);
    
    res.json({ success: true, data: { anomalyId, alertId, spikeTemp } });
  } catch (error) { next(error); }
};
