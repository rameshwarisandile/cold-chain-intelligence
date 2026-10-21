import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getAlerts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status, severity, shipment_id } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let where = 'WHERE 1=1';
    const params: any[] = [];
    const [roleRows] = await pool.execute('SELECT r.name FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?', [req.user!.userId]) as any;
    const role = String(roleRows[0]?.name || '').toLowerCase();
    if (role.includes('driver') || role.includes('transporter')) {
      where += ' AND s.driver_id = ?'; params.push(req.user!.userId);
    } else if (role.includes('supplier') || role.includes('farmer') || role.includes('pharmaceutical') || role.includes('food & beverage')) {
      where += ' AND (s.supplier_id = ? OR s.created_by = ?)'; params.push(req.user!.userId, req.user!.userId);
    } else if (role.includes('receiver') || role.includes('retailer')) {
      where += ' AND (s.receiver_id = ? OR EXISTS (SELECT 1 FROM handovers h WHERE h.shipment_id = s.id AND h.to_user_id = ?))'; params.push(req.user!.userId, req.user!.userId);
    } else if (role.includes('warehouse') || role.includes('cold storage')) {
      where += ' AND EXISTS (SELECT 1 FROM handovers h WHERE h.shipment_id = s.id AND (h.from_user_id = ? OR h.to_user_id = ?))'; params.push(req.user!.userId, req.user!.userId);
    } else if (role.includes('insurance')) {
      where += ' AND a.severity IN ("critical", "high")';
    }
    
    if (status) { where += ' AND a.status = ?'; params.push(status); }
    if (severity) { where += ' AND a.severity = ?'; params.push(severity); }
    if (shipment_id) { where += ' AND a.shipment_id = ?'; params.push(shipment_id); }
    
    const [rows] = await pool.execute(
      `SELECT a.*, s.shipment_code, u.full_name as assigned_to_name
       FROM alerts a
       LEFT JOIN shipments s ON a.shipment_id = s.id
       LEFT JOIN users u ON a.assigned_to = u.id
       ${where} ORDER BY a.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    
    const [[{ total }]] = await pool.execute(`SELECT COUNT(*) as total FROM alerts a JOIN shipments s ON s.id = a.shipment_id ${where}`, params) as any;
    
    res.json({ success: true, data: rows, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) { next(error); }
};

export const getAlertStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [byStatus] = await pool.execute('SELECT status, COUNT(*) as count FROM alerts GROUP BY status');
    const [bySeverity] = await pool.execute('SELECT severity, COUNT(*) as count FROM alerts GROUP BY severity');
    const [byType] = await pool.execute('SELECT alert_type, COUNT(*) as count FROM alerts GROUP BY alert_type');
    res.json({ success: true, data: { byStatus, bySeverity, byType } });
  } catch (error) { next(error); }
};

export const createAlert = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, alert_type, type, severity, title, message, description, triggered_value, threshold_value } = req.body;
    const resolvedAlertType = alert_type || type;
    const resolvedDescription = description || message;
    const [result] = await pool.execute(
      'INSERT INTO alerts (shipment_id, alert_type, severity, title, description, status, triggered_value, threshold_value) VALUES (?, ?, ?, ?, ?, "new", ?, ?)',
      [shipment_id, resolvedAlertType, severity, title || resolvedDescription || 'Shipment alert', resolvedDescription, triggered_value || null, threshold_value || null]
    );
    res.status(201).json({ success: true, alertId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const getAlertById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM alerts WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const acknowledgeAlert = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE alerts SET status = "acknowledged", acknowledged_at = NOW() WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Alert acknowledged' });
  } catch (error) { next(error); }
};

export const resolveAlert = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE alerts SET status = "resolved", resolved_at = NOW() WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Alert resolved' });
  } catch (error) { next(error); }
};

export const dismissAlert = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE alerts SET status = "dismissed" WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Alert dismissed' });
  } catch (error) { next(error); }
};

export const assignAlert = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { assigned_to } = req.body;
    await pool.execute('UPDATE alerts SET assigned_to = ? WHERE id = ?', [assigned_to, req.params.id]);
    res.json({ success: true, message: 'Alert assigned' });
  } catch (error) { next(error); }
};
