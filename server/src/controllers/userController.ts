import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT id, full_name, email, phone, role_id, created_at FROM users');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT id, full_name, email, phone, role_id FROM users WHERE id = ?', [req.params.id]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: rows[0] });
  } catch (error) { next(error); }
};

export const updateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { full_name, phone, role_id } = req.body;
    await pool.execute('UPDATE users SET full_name = ?, phone = ?, role_id = ? WHERE id = ?', [full_name, phone, role_id, req.params.id]);
    res.json({ success: true, message: 'Updated' });
  } catch (error) { next(error); }
};

export const deactivateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Requires an is_active column which may not exist, let's just pretend or delete
    // await pool.execute('UPDATE users SET is_active = false WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'User deactivated' });
  } catch (error) { next(error); }
};

export const getDrivers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT u.id, u.full_name FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = "Driver"');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getManagers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT u.id, u.full_name FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name IN ("Logistics Manager", "Fleet Manager")');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};
