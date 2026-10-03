import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  change?: string | number;
  color?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, icon, change, color = 'text-gray-900' }) => {
  const Icon = icon;

  return (
    <div className="bg-white rounded-lg shadow p-5 flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-500 truncate">{label}</p>
        <p className={`mt-1 text-3xl font-semibold ${color}`}>{value}</p>
        {change && (
          <p className="mt-1 text-sm font-medium text-green-600">
            {change}
          </p>
        )}
      </div>
      <div className="p-3 bg-gray-50 rounded-full">
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
};
