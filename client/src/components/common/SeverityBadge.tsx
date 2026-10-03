import React from 'react';
import { getSeverityIcon } from '../../utils/helpers';

interface SeverityBadgeProps {
  severity: string;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({ severity }) => {
  return (
    <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
      <span aria-hidden="true">{getSeverityIcon(severity)}</span>
      <span>{severity}</span>
    </span>
  );
};
