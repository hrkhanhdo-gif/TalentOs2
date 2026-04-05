import React from 'react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: number | string;
  icon?: string; // simple emoji or SVG name
}

export const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon }) => {
  return (
    <div className="metric-card glass-card p-6 flex items-center space-x-4">
      {icon && <span className="text-3xl">{icon}</span>}
      <div>
        <p className="text-sm text-gray-400 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-white mt-1">{value}</p>
      </div>
    </div>
  );
};
