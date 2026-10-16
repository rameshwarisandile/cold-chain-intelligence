import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/database';

const businessRoles = [
  { name: 'Farmers & Suppliers', description: 'Ship perishable agricultural products', permissions: ['own_shipments', 'monitoring'] },
  { name: 'Transporters & Drivers', description: 'Transport goods safely and respond to transit alerts', permissions: ['own_shipments', 'monitoring', 'actions', 'handover'] },
  { name: 'Cold Storage & Warehouse Operators', description: 'Manage temperature-controlled storage and handovers', permissions: ['handover', 'evidence', 'monitoring'] },
  { name: 'Logistics & Distribution Companies', description: 'Coordinate complete shipment movement and delivery', permissions: ['shipments', 'monitoring', 'alerts', 'incidents', 'reports', 'analytics'] },
  { name: 'Pharmaceutical Companies', description: 'Move medicines, vaccines and temperature-sensitive products', permissions: ['own_shipments', 'monitoring', 'evidence'] },
  { name: 'Food & Beverage Companies', description: 'Ship dairy, seafood, frozen food and other perishables', permissions: ['own_shipments', 'monitoring', 'evidence'] },
  { name: 'Retailers & Supermarkets / Receivers', description: 'Receive and verify the condition of delivered goods', permissions: ['handover', 'own_shipments', 'evidence'] },
  { name: 'Quality Control / Quality Assurance Teams', description: 'Verify shipment condition and compliance', permissions: ['monitoring', 'evidence', 'reports'] },
  { name: 'Insurance Companies & Claims Teams', description: 'Assess damage, loss and shipment claims', permissions: ['evidence', 'reports', 'incidents'] },
  { name: 'Management & Supply Chain Managers', description: 'Monitor performance, risks, incidents and loss trends', permissions: ['shipments', 'monitoring', 'alerts', 'incidents', 'reports', 'analytics'] },
];

const ensureBusinessRoles = async () => {
  for (const role of businessRoles) {
    await pool.execute('INSERT IGNORE INTO roles (name, description, permissions) VALUES (?, ?, ?)', [role.name, role.description, JSON.stringify(role.permissions)]);
  }
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureBusinessRoles();
    const { phone, password, organization_id, organization_name } = req.body;
    const fullName = String(req.body.full_name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    if (fullName.length < 2 || !email || !password || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Full name, email and a password of at least 8 characters are required' });
    }
    const requestedRole = Number(req.body.role_id);
    const [roleRows] = await pool.execute('SELECT id, name, permissions FROM roles WHERE id = ? OR name = ? LIMIT 1', [requestedRole || 0, req.body.role_name || 'Driver']);
    const selectedRole = (roleRows as any[])[0];
    if (!selectedRole) return res.status(400).json({ success: false, message: 'Selected role is not available. Please choose another role.' });
    const role_id = selectedRole.id;
    let resolvedOrganizationId = organization_id ?? null;
    if (!resolvedOrganizationId && organization_name) {
      const [organizations] = await pool.execute('SELECT id FROM organizations WHERE name = ? LIMIT 1', [organization_name]);
      resolvedOrganizationId = (organizations as any[])[0]?.id ?? null;
    }
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if ((existing as any[]).length > 0) return res.status(400).json({ success: false, message: 'Email already registered' });
    const password_hash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (full_name, email, phone, password_hash, role_id, organization_id) VALUES (?, ?, ?, ?, ?, ?)',
      [fullName, email, phone ?? null, password_hash, role_id, resolvedOrganizationId]
    );
    const userId = (result as any).insertId;
    const token = jwt.sign({ userId, roleId: role_id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    return res.status(201).json({ success: true, token, user: { id: userId, full_name: fullName, email, phone: phone ?? null, role_id, role_name: selectedRole.name, permissions: selectedRole.permissions } });
  } catch (error) { next(error); }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const { password } = req.body;
    const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = (users as any[])[0];
    if (!user || !user.is_active) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const token = jwt.sign({ userId: user.id, roleId: user.role_id }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    await pool.execute('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
    const [roleRows] = await pool.execute('SELECT name, permissions FROM roles WHERE id = ?', [user.role_id]);
    const role = (roleRows as any[])[0];
    return res.json({ success: true, token, user: { id: user.id, full_name: user.full_name, email: user.email, phone: user.phone, role_id: user.role_id, role_name: role?.name, permissions: role?.permissions } });
  } catch (error) { next(error); }
};

export const getProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const [rows] = await pool.execute('SELECT u.id, u.full_name, u.email, u.phone, u.role_id, r.name as role_name, r.permissions, o.name as organization_name, u.created_at, u.last_login FROM users u LEFT JOIN roles r ON u.role_id = r.id LEFT JOIN organizations o ON u.organization_id = o.id WHERE u.id = ?', [userId]) as any;
    if (!rows.length) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: { ...rows[0], permissions: typeof rows[0].permissions === 'string' ? JSON.parse(rows[0].permissions) : rows[0].permissions } });
  } catch (error) { next(error); }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const { full_name, phone } = req.body;
    await pool.execute('UPDATE users SET full_name = ?, phone = ? WHERE id = ?', [full_name, phone ?? null, userId]);
    res.json({ success: true, message: 'Profile updated' });
  } catch (error) { next(error); }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const { old_password, new_password } = req.body;
    const [users] = await pool.execute('SELECT password_hash FROM users WHERE id = ?', [userId]) as any;
    const isMatch = await bcrypt.compare(old_password, users[0].password_hash);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Incorrect old password' });
    const hash = await bcrypt.hash(new_password, 12);
    await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId]);
    res.json({ success: true, message: 'Password changed' });
  } catch (error) { next(error); }
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email } = req.body;
    const [users] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]) as any;
    if (!users.length) return res.status(404).json({ success: false, message: 'Not found' });
    const resetToken = jwt.sign({ resetEmail: email }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });
    res.json({ success: true, resetToken });
  } catch (error) { next(error); }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { token, new_password } = req.body;
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret') as any;
    const hash = await bcrypt.hash(new_password, 12);
    await pool.execute('UPDATE users SET password_hash = ? WHERE email = ?', [hash, decoded.resetEmail]);
    res.json({ success: true, message: 'Password reset' });
  } catch (error) { next(error); }
};

export const getRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await ensureBusinessRoles();
    const roleNames = businessRoles.map(role => role.name);
    const placeholders = roleNames.map(() => '?').join(', ');
    const [rows] = await pool.execute(`SELECT id, name, description FROM roles WHERE name IN (${placeholders}) ORDER BY id`, roleNames);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
};
