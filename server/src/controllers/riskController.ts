import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getRiskScore = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    if (!/^\d+$/.test(shipmentId) || Number(shipmentId) < 1) return res.status(400).json({ success: false, message: 'A valid shipment ID is required.' });
    const [rows] = await pool.execute('SELECT * FROM risk_predictions WHERE shipment_id = ? ORDER BY predicted_at DESC LIMIT 1', [shipmentId]) as any;
    if (!rows.length) return res.json({ success: true, data: { overall_score: 0, risk_level: 'low', factors: [] } });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const getRiskHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    if (!/^\d+$/.test(shipmentId) || Number(shipmentId) < 1) return res.status(400).json({ success: false, message: 'A valid shipment ID is required.' });
    const [rows] = await pool.execute('SELECT overall_score, risk_level, predicted_at FROM risk_predictions WHERE shipment_id = ? ORDER BY predicted_at ASC', [shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const calculateAndStoreRisk = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    if (!/^\d+$/.test(shipmentId) || Number(shipmentId) < 1) return res.status(400).json({ success: false, message: 'A valid shipment ID is required.' });
    const [[shipment]] = await pool.execute('SELECT temp_min, temp_max, humidity_min, humidity_max, expected_delivery, status FROM shipments WHERE id = ?', [shipmentId]) as any;
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found.' });
    const [[temp]] = await pool.execute('SELECT COUNT(*) total, SUM(is_anomaly OR value < ? OR value > ?) anomalies FROM temperature_readings WHERE shipment_id = ? AND recorded_at >= NOW() - INTERVAL 24 HOUR', [shipment.temp_min, shipment.temp_max, shipmentId]) as any;
    const [[humidity]] = await pool.execute('SELECT COUNT(*) total, SUM(is_anomaly OR (? IS NOT NULL AND value < ?) OR (? IS NOT NULL AND value > ?)) anomalies FROM humidity_readings WHERE shipment_id = ? AND recorded_at >= NOW() - INTERVAL 24 HOUR', [shipment.humidity_min, shipment.humidity_min, shipment.humidity_max, shipment.humidity_max, shipmentId]) as any;
    const [[reefer]] = await pool.execute("SELECT COUNT(*) total, SUM(mode IN ('alarm','off')) failures FROM reefer_status WHERE shipment_id = ? AND recorded_at >= NOW() - INTERVAL 24 HOUR", [shipmentId]) as any;
    const [[door]] = await pool.execute("SELECT COUNT(*) total, SUM(event_type = 'alarm' OR is_authorized = 0) incidents FROM door_events WHERE shipment_id = ? AND recorded_at >= NOW() - INTERVAL 24 HOUR", [shipmentId]) as any;
    const [[gps]] = await pool.execute('SELECT COUNT(*) total, MAX(recorded_at) last_seen FROM gps_tracking WHERE shipment_id = ? AND recorded_at >= NOW() - INTERVAL 24 HOUR', [shipmentId]) as any;
    const [[alerts]] = await pool.execute("SELECT COUNT(*) total FROM alerts WHERE shipment_id = ? AND status IN ('new','acknowledged','in_progress')", [shipmentId]) as any;
    const ratio = (row: any) => Number(row.total) ? Math.min(100, Math.round(Number(row.anomalies || 0) * 100 / Number(row.total))) : 0;
    const tempScore = ratio(temp), humidityScore = ratio(humidity);
    const reeferScore = Number(reefer.total) ? (Number(reefer.failures) ? 100 : 0) : 15;
    const doorScore = Number(door.total) ? Math.min(100, Number(door.incidents || 0) * 25) : 0;
    const routeScore = Number(gps.total) ? (Date.now() - new Date(gps.last_seen).getTime() > 7200000 ? 60 : 0) : 20;
    const delayScore = shipment.expected_delivery && new Date(shipment.expected_delivery).getTime() < Date.now() && !['delivered', 'closed'].includes(shipment.status) ? 80 : 0;
    const overall_score = Math.round(Math.min(100, tempScore * .25 + humidityScore * .1 + reeferScore * .2 + doorScore * .15 + routeScore * .1 + delayScore * .1 + Math.min(100, Number(alerts.total) * 10) * .1));
    const risk_level = overall_score >= 75 ? 'critical' : overall_score >= 50 ? 'high' : overall_score >= 25 ? 'medium' : 'low';
    const factors = [tempScore && `Temperature anomalies: ${temp.anomalies} of ${temp.total} readings`, humidityScore && `Humidity anomalies: ${humidity.anomalies} of ${humidity.total} readings`, Number(reefer.failures) && `Refrigeration failures: ${reefer.failures}`, Number(door.incidents) && `Door incidents: ${door.incidents}`, routeScore && 'GPS is missing or stale', delayScore && 'Shipment is past its expected delivery time', Number(alerts.total) && `Active alerts: ${alerts.total}`].filter(Boolean);
    const [result] = await pool.execute('INSERT INTO risk_predictions (shipment_id, overall_score, risk_level, temp_score, humidity_score, reefer_score, door_score, route_score, delay_score, factors, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, FALSE)', [shipmentId, overall_score, risk_level, tempScore, humidityScore, reeferScore, doorScore, routeScore, delayScore, JSON.stringify(factors)]);
    res.json({ success: true, data: { id: (result as any).insertId, shipment_id: Number(shipmentId), overall_score, risk_level, temp_score: tempScore, humidity_score: humidityScore, reefer_score: reeferScore, door_score: doorScore, route_score: routeScore, delay_score: delayScore, factors, predicted_at: new Date() } });
  } catch (error) { next(error); }
};
