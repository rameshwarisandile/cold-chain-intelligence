import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (d: string) => d ? format(new Date(d), 'dd MMM yyyy') : '';
export const formatDateTime = (d: string) => d ? format(new Date(d), 'dd MMM yyyy, HH:mm') : '';
export const timeAgo = (d: string) => d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : '';
export const formatTemp = (v: number) => `${v.toFixed(1)}°C`;
export const formatHumidity = (v: number) => `${v.toFixed(1)}%`;

export const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    created: 'bg-slate-100 text-slate-800', loading: 'bg-blue-100 text-blue-800',
    in_transit: 'bg-cold-100 text-cold-800', at_risk: 'bg-red-100 text-red-800',
    recovery: 'bg-amber-100 text-amber-800', delayed: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800', closed: 'bg-gray-100 text-gray-600',
    new: 'bg-red-100 text-red-800', acknowledged: 'bg-amber-100 text-amber-800',
    in_progress: 'bg-blue-100 text-blue-800', resolved: 'bg-green-100 text-green-800',
    dismissed: 'bg-gray-100 text-gray-600', open: 'bg-red-100 text-red-800',
    investigating: 'bg-amber-100 text-amber-800',
    low: 'bg-green-100 text-green-800', medium: 'bg-amber-100 text-amber-800',
    high: 'bg-orange-100 text-orange-800', critical: 'bg-red-100 text-red-800',
    trusted: 'bg-green-100 text-green-800', review: 'bg-amber-100 text-amber-800',
    suspicious: 'bg-red-100 text-red-800'
  };
  return map[status] || 'bg-gray-100 text-gray-800';
};

export const getSeverityIcon = (severity: string) => {
  const map: Record<string, string> = { low: '🟢', medium: '🟡', high: '🟠', critical: '🔴' };
  return map[severity] || '⚪';
};

export const getRiskColor = (score: number) => {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-amber-600';
  if (score >= 40) return 'text-orange-600';
  return 'text-red-600';
};

export const formatCurrency = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
