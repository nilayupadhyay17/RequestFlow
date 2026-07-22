import React from 'react';
import { IssueStatus } from '../types';

const statusConfig: Record<IssueStatus, string> = {
  [IssueStatus.OPEN]: 'bg-status-openBg text-status-open border-status-openBorder',
  [IssueStatus.ASSIGNED]: 'bg-status-assignedBg text-status-assigned border-status-assignedBorder',
  [IssueStatus.IN_PROGRESS]: 'bg-status-progressBg text-status-progress border-status-progressBorder',
  [IssueStatus.RESOLVED]: 'bg-status-resolvedBg text-status-resolved border-status-resolvedBorder',
};

export const StatusBadge: React.FC<{ status: IssueStatus }> = ({ status }) => {
  return (
    <span className={`chip ${statusConfig[status]}`}>
      {status.replace('_', ' ')}
    </span>
  );
};
