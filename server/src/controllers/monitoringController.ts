import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getTemperatureReadings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const { filter = '24h' } = req.query;
    const hours = filter === '1h' ? 1 : filter === '6h' ? 6 : filter === '7d' ? 168 : 24;
    const [rows] = await pool.execute(
      'SELECT id, value, recorded_at, is_anomaly FROM temperature_readings WHERE shipment_id = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? HOUR) ORDER BY recorded_at ASC',
      [shipmentId, hours]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getHumidityReadings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const { filter = '24h' } = req.query;
    const hours = filter === '1h' ? 1 : filter === '6h' ? 6 : filter === '7d' ? 168 : 24;
    const [rows] = await pool.execute(
      'SELECT id, value, recorded_at, is_anomaly FROM humidity_readings WHERE shipment_id = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? HOUR) ORDER BY recorded_at ASC',
      [shipmentId, hours]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getReeferStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const [rows] = await pool.execute('SELECT * FROM reefer_status WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 100', [shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getDoorEvents = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const [rows] = await pool.execute('SELECT * FROM door_events WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 100', [shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getGpsTracking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const [rows] = await pool.execute('SELECT latitude, longitude, recorded_at FROM gps_tracking WHERE shipment_id = ? ORDER BY recorded_at ASC', [shipmentId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getMonitoringSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const timeFilter = req.query.period || '24h';
    const hours = timeFilter === '1h' ? 1 : timeFilter === '6h' ? 6 : timeFilter === '7d' ? 168 : 24;
    
    const [[shipment]] = await pool.execute(
      'SELECT temp_min, temp_max, humidity_min, humidity_max FROM shipments WHERE id = ?',
      [shipmentId]
    ) as any;
    
    const [[tempStats]] = await pool.execute(
      `SELECT MIN(value) as min_val, MAX(value) as max_val, AVG(value) as avg_val, 
       (SELECT value FROM temperature_readings WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 1) as current_val,
       COUNT(*) as total_readings, SUM(CASE WHEN is_anomaly THEN 1 ELSE 0 END) as anomaly_count
       FROM temperature_readings WHERE shipment_id = ? AND recorded_at >= DATE_SUB(NOW(), INTERVAL ? HOUR)`,
      [shipmentId, shipmentId, hours]
    ) as any;
    
    res.json({ 
      success: true, 
      data: { 
        temperature: { 
          current: tempStats?.current_val || 0, 
          min: tempStats?.min_val || 0, 
          max: tempStats?.max_val || 0, 
          avg: tempStats?.avg_val || 0, 
          safe_min: shipment?.temp_min || 0, 
          safe_max: shipment?.temp_max || 0, 
          status: (tempStats?.current_val >= shipment?.temp_min && tempStats?.current_val <= shipment?.temp_max) ? 'normal' : 'breach', 
          anomalies: tempStats?.anomaly_count || 0 
        }
      } 
    });
  } catch (error) { next(error); }
};

export const addTemperatureReading = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const { value, is_anomaly = false } = req.body;
    await pool.execute('INSERT INTO temperature_readings (shipment_id, value, is_anomaly) VALUES (?, ?, ?)', [shipmentId, value, is_anomaly]);
    res.json({ success: true });
  } catch (error) { next(error); }
};

export const addHumidityReading = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    const { value, is_anomaly = false } = req.body;
    await pool.execute('INSERT INTO humidity_readings (shipment_id, value, is_anomaly) VALUES (?, ?, ?)', [shipmentId, value, is_anomaly]);
    res.json({ success: true });
  } catch (error) { next(error); }
};

export const simulateTelemetry = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipmentId } = req.params;
    
    const [lastReadingRows] = await pool.execute(
      'SELECT value, recorded_at FROM temperature_readings WHERE shipment_id = ? ORDER BY recorded_at DESC LIMIT 1',
      [shipmentId]
    ) as any;
    
    let nextVal = 5.0;
    if (lastReadingRows.length > 0) {
      const lastVal = Number(lastReadingRows[0].value);
      const variation = (Math.random() * 0.6) - 0.3; // -0.3 to 0.3
      nextVal = lastVal + variation;
    }
    
    let isAnomaly = false;
    if (Math.random() < 0.05) {
      nextVal += (Math.random() * 5) + 3; // Spike
      isAnomaly = true;
    }
    
    const [[shipment]] = await pool.execute('SELECT temp_min, temp_max, current_humidity FROM shipments WHERE id = ?', [shipmentId]) as any;
    if (!shipment) return res.status(404).json({ success: false, message: 'Shipment not found' });
    const nextHumidity = Math.max(0, Math.min(100, Number(shipment.current_humidity || 55) + (Math.random() * 4 - 2)));
    const path: Array<[number, number, string]> = [
      [19.076, 72.8777, 'Mumbai'], [19.2183, 72.9781, 'Thane'], [18.9894, 73.1175, 'Panvel'], [18.7537, 73.405, 'Lonavala'], [18.5204, 73.8567, 'Pune']
    ];
    const [[gpsCount]] = await pool.execute('SELECT COUNT(*) as count FROM gps_tracking WHERE shipment_id = ?', [shipmentId]) as any;
    const point = path[Number(gpsCount.count) % path.length];
    const recordedAt = new Date();
    await pool.execute('INSERT INTO temperature_readings (shipment_id, value, latitude, longitude, recorded_at, is_anomaly) VALUES (?, ?, ?, ?, ?, ?)', [shipmentId, nextVal, point[0], point[1], recordedAt, isAnomaly]);
    await pool.execute('INSERT INTO humidity_readings (shipment_id, value, latitude, longitude, recorded_at, is_anomaly) VALUES (?, ?, ?, ?, ?, ?)', [shipmentId, nextHumidity, point[0], point[1], recordedAt, false]);
    await pool.execute('INSERT INTO gps_tracking (shipment_id, latitude, longitude, speed, city, recorded_at) VALUES (?, ?, ?, ?, ?, ?)', [shipmentId, point[0], point[1], 48, point[2], recordedAt]);
    await pool.execute('UPDATE shipments SET current_temp = ?, current_humidity = ?, current_lat = ?, current_lng = ?, status = IF(?, "at_risk", status) WHERE id = ?', [nextVal, nextHumidity, point[0], point[1], isAnomaly, shipmentId]);
    await pool.execute('INSERT INTO shipment_timeline (shipment_id, event_type, event_title, description, location, latitude, longitude, is_system, event_time) VALUES (?, ?, ?, ?, ?, ?, ?, true, ?)', [shipmentId, isAnomaly ? 'temperature_breach' : 'gps_update', isAnomaly ? 'Temperature breach detected' : 'GPS telemetry updated', isAnomaly ? `Temperature reached ${nextVal.toFixed(1)}°C` : 'Demo telemetry location advanced', point[2], point[0], point[1], recordedAt]);
    
    res.json({ success: true, data: { value: nextVal, humidity: nextHumidity, latitude: point[0], longitude: point[1], city: point[2], is_anomaly: isAnomaly, recorded_at: recordedAt } });
  } catch (error) { next(error); }
};
