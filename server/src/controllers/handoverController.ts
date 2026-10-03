import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getHandovers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute(
      `SELECT h.*, u1.full_name as from_name, u2.full_name as to_name 
       FROM handover_records h 
       LEFT JOIN users u1 ON h.from_user = u1.id 
       LEFT JOIN users u2 ON h.to_user = u2.id 
       WHERE h.shipment_id = ? ORDER BY h.created_at DESC`,
      [req.params.shipmentId]
    );
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createHandover = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { shipment_id, to_user, location, notes, is_final } = req.body;
    
    const [result] = await pool.execute(
      'INSERT INTO handover_records (shipment_id, from_user, to_user, location, notes, is_final) VALUES (?, ?, ?, ?, ?, ?)',
      [shipment_id, req.user?.userId, to_user, location, notes, is_final || false]
    );
    
    await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, description, event_time) VALUES (?, "handover_initiated", ?, NOW())',
      [shipment_id, `Handover initiated at ${location}`]
    );
    
    res.status(201).json({ success: true, handoverId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const confirmHandover = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { notes } = req.body;
    
    await pool.execute('UPDATE handover_records SET is_confirmed = true, confirmed_at = NOW(), to_user_notes = ? WHERE id = ?', [notes, req.params.id]);
    
    const [rows] = await pool.execute('SELECT shipment_id, is_final FROM handover_records WHERE id = ?', [req.params.id]) as any;
    if (rows.length > 0) {
      const { shipment_id, is_final } = rows[0];
      await pool.execute(
        'INSERT INTO shipment_timeline (shipment_id, event_type, description, event_time) VALUES (?, "handover_confirmed", "Handover confirmed", NOW())',
        [shipment_id]
      );
      
      if (is_final) {
        await pool.execute('UPDATE shipments SET status = "delivered" WHERE id = ?', [shipment_id]);
      }
    }
    
    res.json({ success: true, message: 'Handover confirmed' });
  } catch (error) { next(error); }
};

export const getHandoverById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM handover_records WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};
