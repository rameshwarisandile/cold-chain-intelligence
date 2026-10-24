import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  change?: string | number;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, change, color = 'text-gray-900' }) => {
  const Icon = icon;

  return (
    <div className="kpi-card card flex items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
        <p className={`mt-1.5 text-2xl font-bold tracking-tight ${color}`}>{value}</p>
        {change && (
          <p className="mt-1.5 text-xs font-semibold text-emerald-700">
            {change}
          </p>
        )}
      </div>
      <div className="icon-tile rounded-lg p-3">
        <Icon className="h-5 w-5" strokeWidth={1.8} />
      </div>
    </div>
  );
};
