import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const getVehicles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM vehicles');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const getAvailableVehicles = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    // Assumes vehicles table has a status column, if not just return all
    const [rows] = await pool.execute('SELECT * FROM vehicles WHERE status = "available"');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};

export const createVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { vehicle_number, type, capacity, current_location } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO vehicles (vehicle_number, type, capacity, current_location, status) VALUES (?, ?, ?, ?, "available")',
      [vehicle_number, type, capacity, current_location]
    );
    res.status(201).json({ success: true, vehicleId: (result as any).insertId });
  } catch (error) { next(error); }
};

export const updateVehicle = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { status, current_location } = req.body;
    await pool.execute('UPDATE vehicles SET status = ?, current_location = ? WHERE id = ?', [status, current_location, req.params.id]);
    res.json({ success: true, message: 'Vehicle updated' });
  } catch (error) { next(error); }
};
