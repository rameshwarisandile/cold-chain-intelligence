import React from 'react';
import { Snowflake } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>;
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
    <div className="page-heading page-heading-panel flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="page-heading-main flex items-start gap-3">
        {Icon && (
          <div className="icon-tile mt-0.5 rounded-lg p-2.5">
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </div>
        )}
        <div className="min-w-0">
          <p className="page-heading-breadcrumb inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"><Snowflake className="h-3.5 w-3.5" strokeWidth={2} /> CHILLNET <span className="px-0.5 text-slate-300">/</span> Operations</p>
          <h1 className="mt-1.5 text-[1.7rem] font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-500">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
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
