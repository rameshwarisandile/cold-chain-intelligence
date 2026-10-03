import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import pool from '../config/database';

export const requireRoles = (allowedRoles: string[]) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
      const [rows] = await pool.execute('SELECT r.name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?', [req.user.userId]) as any;
      if (!rows.length || !allowedRoles.includes(rows[0].name)) {
        return res.status(403).json({ success: false, message: 'Insufficient permissions' });
      }
      req.user.roleName = rows[0].name;
      next();
    } catch (error) { next(error); }
  };
};
