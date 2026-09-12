interface SeverityBadgeProps {
  severity: 'low' | 'moderate' | 'high';
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const config = {
    low: { label: 'Low Risk', bg: 'bg-success-100', text: 'text-success-700', dot: 'bg-success-500' },
    moderate: { label: 'Moderate', bg: 'bg-warning-100', text: 'text-warning-700', dot: 'bg-warning-500' },
    high: { label: 'High Risk', bg: 'bg-danger-100', text: 'text-danger-700', dot: 'bg-danger-500' },
  };
  const c = config[severity];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}
