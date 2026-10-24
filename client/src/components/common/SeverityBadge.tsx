import React from 'react';
import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';

interface SeverityBadgeProps {
  severity: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  const level = severity.toLowerCase();
  const Icon = level === 'critical' ? ShieldAlert : level === 'high' || level === 'medium' ? AlertTriangle : Info;
  const tone = level === 'critical' ? 'border-rose-200 bg-rose-50 text-rose-800' : level === 'high' ? 'border-orange-200 bg-orange-50 text-orange-800' : level === 'medium' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${tone}`}>
      <Icon size={13} strokeWidth={2} aria-hidden="true" />
      <span>{level}</span>
    </span>
  );
};
