import type { User } from '../types';

const ACCESS: Record<string, string[]> = {
  admin: ['*'],
  'logistics manager': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced', 'reports', 'users'],
  'fleet manager': ['dashboard', 'shipments', 'monitoring', 'ai', 'alerts', 'response', 'evidence', 'incidents', 'advanced'],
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

export function roleAccess(user?: Pick<User, 'role_name'> | null): string[] {
  const role = (user?.role_name || '').trim().toLowerCase();
  return ACCESS[role] || ['dashboard', 'shipments', 'monitoring', 'alerts', 'evidence'];
}

export function canAccessPath(user: Pick<User, 'role_name'> | null | undefined, path: string): boolean {
  const access = roleAccess(user);
  if (access.includes('*') || path === '/profile' || path === '/settings' || path === '/dashboard') return true;
  const prefix = path.startsWith('/ai/') ? 'ai'
    : ['/shipments', '/monitoring'].some(p => path.startsWith(p)) ? (path.startsWith('/monitoring') ? 'monitoring' : 'shipments')
    : ['/alerts'].some(p => path.startsWith(p)) ? 'alerts'
    : ['/rescue', '/actions', '/escalation'].some(p => path.startsWith(p)) ? 'response'
    : ['/timeline', '/evidence', '/handover'].some(p => path.startsWith(p)) ? 'evidence'
    : path.startsWith('/incidents') ? 'incidents'
    : ['/protection-score', '/sensor-trust', '/multimodal'].some(p => path.startsWith(p)) ? 'advanced'
    : ['/analytics', '/reports'].some(p => path.startsWith(p)) ? 'reports'
    : path.startsWith('/users') ? 'users' : 'dashboard';
  return access.includes(prefix);
}
