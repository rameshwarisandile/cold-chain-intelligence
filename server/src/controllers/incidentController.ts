import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getIncidents = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status, type, severity, shipment_id } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    let where = 'WHERE 1=1';
    const params: any[] = [];
    if (status) { where += ' AND i.status = ?'; params.push(status); }
    if (type) { where += ' AND i.incident_type = ?'; params.push(type); }
    if (severity) { where += ' AND i.severity = ?'; params.push(severity); }
    if (shipment_id) { where += ' AND i.shipment_id = ?'; params.push(shipment_id); }
    
    const [rows] = await pool.execute(
      `SELECT i.*, s.shipment_code, u.full_name as reported_by_name, COALESCE(loss.estimated_loss_value, 0) AS estimated_loss_value
       FROM incidents i
       LEFT JOIN shipments s ON i.shipment_id = s.id
       LEFT JOIN users u ON i.owner_id = u.id
       LEFT JOIN (SELECT incident_id, SUM(estimated_loss_value) AS estimated_loss_value FROM damage_records GROUP BY incident_id) loss ON loss.incident_id = i.id
       ${where} ORDER BY i.created_at DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    
    const [[{ total }]] = await pool.execute(`SELECT COUNT(*) as total FROM incidents i ${where}`, params) as any;
    res.json({ success: true, data: rows, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) { next(error); }
};

export const createIncident = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, type, incident_type, severity, title, description, possible_cause } = req.body;
    const resolvedType = incident_type || type;
    const incident_code = `INC-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    
    const [result] = await pool.execute(
      'INSERT INTO incidents (incident_code, shipment_id, incident_type, severity, title, description, possible_cause, status, owner_id, detected_at) VALUES (?, ?, ?, ?, ?, ?, ?, "open", ?, NOW())',
      [incident_code, shipment_id, resolvedType, severity, title || `${resolvedType} incident`, description, possible_cause || null, req.user!.userId]
    );
    
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, description, event_time) VALUES (?, "incident_reported", ?, NOW())',
      [shipment_id, `Incident ${incident_code} reported`]
    );
    
    res.status(201).json({ success: true, incidentId: (result as any).insertId, incident_code });
  } catch (error) { next(error); }
};

export const getIncidentById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM incidents WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const updateIncident = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { type, incident_type, severity, title, description, possible_cause } = req.body;
    await pool.execute('UPDATE incidents SET incident_type = COALESCE(?, incident_type), severity = COALESCE(?, severity), title = COALESCE(?, title), description = COALESCE(?, description), possible_cause = COALESCE(?, possible_cause) WHERE id = ?', [incident_type || type || null, severity || null, title || null, description || null, possible_cause || null, req.params.id]);
    res.json({ success: true, message: 'Updated' });
  } catch (error) { next(error); }
};

export const addDamageRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { total_quantity, safe_quantity, affected_quantity, recoverable_quantity, confirmed_loss, estimated_loss_value, confirmed_loss_value, recoverable_value, quantity, unit_value, notes } = req.body;
    const [[incident]] = await pool.execute('SELECT shipment_id FROM incidents WHERE id = ?', [req.params.id]) as any;
    if (!incident) return res.status(404).json({ success: false, message: 'Incident not found' });
    const estimatedValue = estimated_loss_value ?? ((quantity || affected_quantity || 0) * (unit_value || 0));
    
    const [result] = await pool.execute(
      'INSERT INTO damage_records (incident_id, shipment_id, total_quantity, safe_quantity, affected_quantity, recoverable_quantity, confirmed_loss, estimated_loss_value, confirmed_loss_value, recoverable_value, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.params.id, incident.shipment_id, total_quantity || null, safe_quantity || null, affected_quantity || quantity || null, recoverable_quantity || null, confirmed_loss || null, estimatedValue || null, confirmed_loss_value || null, recoverable_value || null, notes || null]
    );
    res.status(201).json({ success: true, recordId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const getDamageRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM damage_records WHERE incident_id = ?', [req.params.id]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const closeIncident = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { resolution_notes, recovery_notes } = req.body;
    await pool.execute('UPDATE incidents SET status = "closed", recovery_notes = ?, resolved_at = NOW() WHERE id = ?', [recovery_notes || resolution_notes || null, req.params.id]);
    res.json({ success: true, message: 'Incident closed' });
  } catch (error) { next(error); }
};
