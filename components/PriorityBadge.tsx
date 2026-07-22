import React from 'react';
import { IssuePriority } from '../types';
import { AlertTriangle, AlertCircle, Minus } from 'lucide-react';

const config = {
  [IssuePriority.HIGH]: {
    className: 'bg-status-openBg text-status-open border-status-openBorder',
    icon: AlertTriangle,
    label: 'High Priority'
  },
  [IssuePriority.MEDIUM]: {
    className: 'bg-status-assignedBg text-status-assigned border-status-assignedBorder',
    icon: AlertCircle,
    label: 'Medium Priority'
  },
  [IssuePriority.LOW]: {
    className: 'bg-steel-100 text-steel-600 border-steel-300',
    icon: Minus,
    label: 'Low Priority'
  }
};

interface PriorityBadgeProps {
  priority: IssuePriority;
  compact?: boolean;
  showIcon?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority, compact = false, showIcon = true }) => {
  const { className, icon: Icon, label } = config[priority];

  return (
    <span className={`chip ${className}`}>
      {showIcon && <Icon className="w-3 h-3" />}
      {compact ? priority : label}
    </span>
  );
};
