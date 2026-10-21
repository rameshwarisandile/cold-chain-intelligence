import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getShipments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 20, status, search, origin, destination, sortBy = 'created_at', sortOrder = 'DESC' } = req.query;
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
    }
    
    if (status) { where += ' AND s.status = ?'; params.push(status); }
    if (search) { where += ' AND (s.shipment_code LIKE ? OR s.product_name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (origin) { where += ' AND s.origin_city = ?'; params.push(origin); }
    if (destination) { where += ' AND s.destination_city = ?'; params.push(destination); }
    
    const validSortColumns = ['created_at', 'departure_time', 'expected_delivery', 'status', 'shipment_code'];
    const safeSortBy = validSortColumns.includes(String(sortBy)) ? sortBy : 'created_at';
    const safeSortOrder = sortOrder === 'ASC' ? 'ASC' : 'DESC';
    
    const [rows] = await pool.execute(
      `SELECT s.*, pc.name as category_name, v.vehicle_number,
       u1.full_name as driver_name, u2.full_name as manager_name,
       u3.full_name as supplier_name,
       (SELECT COUNT(*) FROM alerts a WHERE a.shipment_id = s.id AND a.status = 'new') as active_alerts,
       (SELECT overall_score FROM risk_predictions rp WHERE rp.shipment_id = s.id ORDER BY predicted_at DESC LIMIT 1) as risk_score
       FROM shipments s
       LEFT JOIN product_categories pc ON s.category_id = pc.id
       LEFT JOIN vehicles v ON s.vehicle_id = v.id
       LEFT JOIN users u1 ON s.driver_id = u1.id
       LEFT JOIN users u2 ON s.manager_id = u2.id
       LEFT JOIN users u3 ON s.supplier_id = u3.id
       ${where}
       ORDER BY s.${safeSortBy} ${safeSortOrder}
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    
    const [[{ total }]] = await pool.execute(`SELECT COUNT(*) as total FROM shipments s ${where}`, params) as any;
    
    res.json({ success: true, data: rows, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) { next(error); }
};

export const createShipment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const {
      shipment_code, product_name, category_id, quantity, unit = 'kg', temp_min, temp_max,
      humidity_min, humidity_max, origin_city, origin_address, destination_city, destination_address,
      expected_delivery, departure_time, notes, status = 'created'
    } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO shipments (shipment_code, product_name, category_id, quantity, unit, temp_min, temp_max,
       humidity_min, humidity_max, origin_city, origin_address, destination_city, destination_address,
      expected_delivery, departure_time, notes, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [shipment_code, product_name, category_id ?? null, quantity, unit, temp_min, temp_max,
        humidity_min ?? null, humidity_max ?? null, origin_city, origin_address ?? null,
        destination_city, destination_address ?? null, expected_delivery ?? null, departure_time ?? null,
        notes ?? null, status, req.user!.userId]
    );
    const shipmentId = (result as any).insertId;
    await pool.execute(
      `INSERT INTO shipment_timeline (shipment_id, event_type, event_title, description, created_by, is_system, event_time)
       VALUES (?, 'shipment_created', 'Shipment created', 'Shipment was created from the shipment management module', ?, true, NOW())`,
      [shipmentId, req.user!.userId]
    );
    res.status(201).json({ success: true, shipmentId });
  } catch (error) { next(error); }
};

export const getTransportLegs = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT tl.*, v.vehicle_number
       FROM transport_legs tl
       LEFT JOIN vehicles v ON tl.vehicle_id = v.id
       WHERE tl.shipment_id = ? ORDER BY tl.leg_order ASC`,
      [req.params.id]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createTransportLeg = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { leg_order, mode, origin, destination, vehicle_id, carrier_name, temperature_requirement, started_at, notes } = req.body;
    const [result] = await pool.execute(
      `INSERT INTO transport_legs (shipment_id, leg_order, mode, origin, destination, vehicle_id, carrier_name,
       temperature_requirement, started_at, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.params.id, leg_order, mode, origin, destination, vehicle_id ?? null, carrier_name ?? null,
        temperature_requirement ?? null, started_at ?? null, 'pending', notes ?? null]
    );
    res.status(201).json({ success: true, legId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const updateTransportLeg = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, origin, destination, vehicle_id, carrier_name, started_at, completed_at, notes } = req.body;
    await pool.execute(
      `UPDATE transport_legs SET status = COALESCE(?, status), origin = COALESCE(?, origin),
       destination = COALESCE(?, destination), vehicle_id = COALESCE(?, vehicle_id),
       carrier_name = COALESCE(?, carrier_name), started_at = COALESCE(?, started_at),
       completed_at = COALESCE(?, completed_at), notes = COALESCE(?, notes) WHERE id = ?`,
      [status ?? null, origin ?? null, destination ?? null, vehicle_id ?? null, carrier_name ?? null,
        started_at ?? null, completed_at ?? null, notes ?? null, req.params.legId]
    );
    res.json({ success: true, message: 'Transport leg updated' });
  } catch (error) { next(error); }
};

export const getShipmentById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [roleRows] = await pool.execute('SELECT r.name FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?', [req.user!.userId]) as any;
    const role = String(roleRows[0]?.name || '').toLowerCase();
    let accessClause = '';
    const accessParams: any[] = [];
    if (role.includes('driver') || role.includes('transporter')) { accessClause = ' AND s.driver_id = ?'; accessParams.push(req.user!.userId); }
    else if (role.includes('supplier') || role.includes('farmer') || role.includes('pharmaceutical') || role.includes('food & beverage')) { accessClause = ' AND (s.supplier_id = ? OR s.created_by = ?)'; accessParams.push(req.user!.userId, req.user!.userId); }
    else if (role.includes('receiver') || role.includes('retailer')) { accessClause = ' AND (s.receiver_id = ? OR EXISTS (SELECT 1 FROM handovers h WHERE h.shipment_id = s.id AND h.to_user_id = ?))'; accessParams.push(req.user!.userId, req.user!.userId); }
    else if (role.includes('warehouse') || role.includes('cold storage')) { accessClause = ' AND EXISTS (SELECT 1 FROM handovers h WHERE h.shipment_id = s.id AND (h.from_user_id = ? OR h.to_user_id = ?))'; accessParams.push(req.user!.userId, req.user!.userId); }
    const [rows] = await pool.execute(
      `SELECT s.*, pc.name as category_name, v.vehicle_number,
       u1.full_name as driver_name, u2.full_name as manager_name,
       u3.full_name as supplier_name
       FROM shipments s
       LEFT JOIN product_categories pc ON s.category_id = pc.id
       LEFT JOIN vehicles v ON s.vehicle_id = v.id
       LEFT JOIN users u1 ON s.driver_id = u1.id
       LEFT JOIN users u2 ON s.manager_id = u2.id
       LEFT JOIN users u3 ON s.supplier_id = u3.id
       WHERE s.id = ?${accessClause}`,
      [req.params.id, ...accessParams]
    ) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Shipment not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const updateShipment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id;
    const { product_name, quantity, temp_min, temp_max, origin_city, destination_city } = req.body;
    await pool.execute(
      'UPDATE shipments SET product_name = ?, quantity = ?, temp_min = ?, temp_max = ?, origin_city = ?, destination_city = ? WHERE id = ?',
      [product_name, quantity, temp_min, temp_max, origin_city, destination_city, id]
    );
    res.json({ success: true, message: 'Shipment updated' });
  } catch (error) { next(error); }
};

export const deleteShipment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE shipments SET status = "closed" WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Shipment deleted' });
  } catch (error) { next(error); }
};

export const updateShipmentStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE shipments SET status = ? WHERE id = ?', [status, req.params.id]);
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, event_title, description, event_time) VALUES (?, ?, ?, ?, NOW())',
      [req.params.id, 'status_change', 'Shipment status changed', `Status changed to ${status}`]
    );
    res.json({ success: true, message: 'Status updated' });
  } catch (error) { next(error); }
};
