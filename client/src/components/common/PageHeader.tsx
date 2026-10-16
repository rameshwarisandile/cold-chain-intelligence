import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string }>;
  actions?: React.ReactNode;
  statusChip?: { label: string; color?: 'green' | 'amber' | 'red' | 'blue' | 'indigo' | 'cold' };
}

const chipColors: Record<string, string> = {
  green: 'bg-green-100 text-green-700 border-green-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  red: 'bg-red-100 text-red-700 border-red-200',
  blue: 'bg-blue-100 text-blue-700 border-blue-200',
  indigo: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  cold: 'bg-cold-100 text-cold-700 border-cold-200',
};

export const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, icon: Icon, actions, statusChip }) => {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-cold-500 to-navy-600 text-white shadow-md shadow-cold-500/30">
            <Icon className="w-6 h-6" />
          </div>
        )}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        {statusChip && (
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${chipColors[statusChip.color || 'cold']}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
            {statusChip.label}
          </span>
        )}
        {actions}
      </div>
    </div>
  );
};

export default PageHeader;
