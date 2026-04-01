interface StatCardProps {
  label: string;
  value: number;
  variant?: 'default' | 'overdue' | 'success';
}

export function StatCard({ label, value, variant = 'default' }: StatCardProps) {
  const valueColor = {
    default: 'text-white',
    overdue: value > 0 ? 'text-[var(--color-overdue)]' : 'text-[var(--color-success)]',
    success: 'text-[var(--color-success)]',
  }[variant];

  const borderColor = variant === 'overdue' && value > 0
    ? 'border-[var(--color-overdue)]/20'
    : 'border-[var(--color-border)]';

  return (
    <div className={`bg-[var(--color-surface)] border ${borderColor} rounded-xl p-5`}>
      <div className="text-xs text-[var(--color-text-muted)] mb-2">{label}</div>
      <div className={`text-3xl font-bold ${valueColor}`}>{value}</div>
    </div>
  );
}
