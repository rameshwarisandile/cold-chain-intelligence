import { format, formatDistanceToNow } from 'date-fns';

export const formatDate = (d: string) => d ? format(new Date(d), 'dd MMM yyyy') : '';
export const formatDateTime = (d: string) => d ? format(new Date(d), 'dd MMM yyyy, HH:mm') : '';
export const timeAgo = (d: string) => d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : '';
export const formatTemp = (v: number) => `${v.toFixed(1)}°C`;
export const formatHumidity = (v: number) => `${v.toFixed(1)}%`;

export const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    created: 'bg-slate-100 text-slate-700', loading: 'bg-cyan-50 text-cyan-800',
    in_transit: 'bg-cold-100 text-cold-800', at_risk: 'bg-rose-50 text-rose-800',
    recovery: 'bg-teal-50 text-teal-800', delayed: 'bg-amber-50 text-amber-800',
    delivered: 'bg-emerald-50 text-emerald-800', closed: 'bg-slate-100 text-slate-600',
    new: 'bg-rose-50 text-rose-800', acknowledged: 'bg-amber-50 text-amber-800',
    in_progress: 'bg-cyan-50 text-cyan-800', resolved: 'bg-emerald-50 text-emerald-800',
    dismissed: 'bg-slate-100 text-slate-600', open: 'bg-rose-50 text-rose-800',
    investigating: 'bg-amber-100 text-amber-800',
    low: 'bg-emerald-50 text-emerald-800', medium: 'bg-amber-50 text-amber-800',
    high: 'bg-orange-50 text-orange-800', critical: 'bg-rose-50 text-rose-800',
    trusted: 'bg-emerald-50 text-emerald-800', review: 'bg-amber-50 text-amber-800',
    suspicious: 'bg-rose-50 text-rose-800'
  };
  return map[status] || 'bg-gray-100 text-gray-800';
};



export const getRiskColor = (score: number) => {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-amber-600';
  if (score >= 40) return 'text-orange-600';
  return 'text-red-600';
};

export const formatCurrency = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
