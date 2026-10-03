import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getTimeline = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    
    const [rows] = await pool.execute(
      'SELECT * FROM shipment_timeline WHERE shipment_id = ? ORDER BY event_time DESC LIMIT ? OFFSET ?',
      [req.params.shipmentId, Number(limit), offset]
    );
    
    const [[{ total }]] = await pool.execute('SELECT COUNT(*) as total FROM shipment_timeline WHERE shipment_id = ?', [req.params.shipmentId]) as any;
    
    res.json({ success: true, data: rows, pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / Number(limit)) } });
  } catch (error) { next(error); }
};

export const addTimelineEvent = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { event_type, description } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO shipment_timeline (shipment_id, event_type, description, event_time) VALUES (?, ?, ?, NOW())',
      [req.params.shipmentId, event_type, description]
    );
    res.status(201).json({ success: true, eventId: (result as any).insertId });
  } catch (error) { next(error); }
};
