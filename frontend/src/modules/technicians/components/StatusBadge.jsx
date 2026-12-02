const STATUS_CONFIG = {
  ASSIGNED: { label: 'Assigned', className: 'badge-assigned' },
  IN_PROGRESS: { label: 'In Progress', className: 'badge-in-progress' },
  ON_HOLD: { label: 'On Hold', className: 'badge-on-hold' },
  RESOLVED: { label: 'Resolved', className: 'badge-resolved' },
};

const PRIORITY_CONFIG = {
  HIGH: { label: 'High', className: 'priority-high' },
  MEDIUM: { label: 'Medium', className: 'priority-medium' },
  LOW: { label: 'Low', className: 'priority-low' },
};

export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? { label: status, className: 'badge-assigned' };
  return <span className={`tech-badge ${cfg.className}`}>{cfg.label}</span>;
}

export function PriorityBadge({ priority }) {
  const cfg = PRIORITY_CONFIG[priority] ?? { label: priority, className: 'priority-medium' };
  return <span className={`tech-priority ${cfg.className}`}>{cfg.label}</span>;
}
