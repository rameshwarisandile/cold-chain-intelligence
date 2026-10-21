import { Response, NextFunction } from 'express';
import pool from '../config/database';
import { AuthRequest } from './auth';

const ACCESS: Record<string, string[]> = {
  admin: ['*'],
  'logistics manager': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced', 'reports', 'users'],
  'fleet manager': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced', 'users'],
  'management & supply chain managers': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced', 'reports'],
  'logistics & distribution companies': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced', 'reports'],
  'transporters & drivers': ['dashboard', 'shipments', 'monitoring', 'alerts', 'response', 'evidence'],
  driver: ['dashboard', 'shipments', 'monitoring', 'alerts', 'response', 'evidence'],
  'cold storage & warehouse operators': ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence'],
  'warehouse manager': ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence'],
  'farmers & suppliers': ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence'],
  supplier: ['dashboard', 'shipments', 'monitoring', 'evidence'],
  'pharmaceutical companies': ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence', 'reports'],
  'food & beverage companies': ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence', 'reports'],
  'retailers & supermarkets / receivers': ['dashboard', 'shipments', 'alerts', 'evidence'],
  receiver: ['dashboard', 'shipments', 'alerts', 'evidence'],
  'quality control / quality assurance teams': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'evidence', 'incidents', 'advanced', 'reports'],
  'insurance companies & claims teams': ['dashboard', 'shipments', 'evidence', 'incidents', 'reports'],
};

function featureForPath(path: string): string {
  if (path.startsWith('/auth/')) return 'account';
  if (path.startsWith('/dashboard')) return 'dashboard';
  if (path.startsWith('/shipments') || path.startsWith('/transport-legs')) return 'shipments';
  if (path.startsWith('/monitoring')) return 'monitoring';
  if (path.startsWith('/ai/') || path.startsWith('/anomalies') || path.startsWith('/risk') || path.startsWith('/rca') || path.startsWith('/predictions') || path.startsWith('/datasets') || path.startsWith('/simulation')) return 'ai';
  if (path.startsWith('/alerts')) return 'alerts';
  if (path.startsWith('/rescue') || path.startsWith('/escalations')) return 'response';
  if (path.startsWith('/evidence') || path.startsWith('/timeline') || path.startsWith('/handover')) return 'evidence';
  if (path.startsWith('/incidents')) return 'incidents';
  if (path.startsWith('/protection-score') || path.startsWith('/sensor-trust')) return 'advanced';
  if (path.startsWith('/analytics') || path.startsWith('/reports')) return 'reports';
  if (path.startsWith('/users') || path.startsWith('/vehicles')) return 'users';
  if (path.startsWith('/notifications')) return 'dashboard';
  return 'unknown';
}

export async function requireFeatureAccess(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (!req.user) return res.status(401).json({ success: false, message: 'Unauthorized' });
    const [rows] = await pool.execute('SELECT r.name FROM users u JOIN roles r ON r.id = u.role_id WHERE u.id = ?', [req.user.userId]) as any;
    const role = String(rows[0]?.name || '').trim().toLowerCase();
    const feature = featureForPath(req.path);
    const access = ACCESS[role] || ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence'];
    if (feature === 'account' || access.includes('*') || access.includes(feature)) return next();
    return res.status(403).json({ success: false, message: 'Your role does not have access to this feature.' });
  } catch (error) { return next(error); }
}
