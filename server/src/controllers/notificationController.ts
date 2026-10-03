import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [req.user!.userId]);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const markAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?', [req.params.id, req.user!.userId]);
    res.json({ success: true, message: 'Marked as read' });
  } catch (error) { next(error); }
};

export const markAllAsRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    await pool.execute('UPDATE notifications SET is_read = true WHERE user_id = ? AND is_read = false', [req.user!.userId]);
    res.json({ success: true, message: 'All marked as read' });
  } catch (error) { next(error); }
};
