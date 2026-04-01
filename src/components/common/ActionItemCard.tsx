import type { ActionItem } from '@/types';

interface ActionItemCardProps {
  item: ActionItem;
  onStatusToggle?: (item: ActionItem) => void;
  onClick?: (item: ActionItem) => void;
  showMeeting?: boolean;
}

const typeLabels: Record<string, { label: string; className: string }> = {
  my_task: { label: '내 할일', className: 'bg-[#1c2d1c] text-[#4ade80]' },
  follow_up: { label: '확인 요청', className: 'bg-[#2d2a1c] text-[#fbbf24]' },
};

const statusLabels: Record<string, { label: string; className: string }> = {
  pending: { label: '대기', className: 'bg-[#1e1e21] text-[#888]' },
  in_progress: { label: '진행중', className: 'bg-[#1c1c2e] text-[#818cf8]' },
  done: { label: '완료', className: 'bg-[#1c2d1c] text-[#4ade80]' },
};

function isOverdue(dueDate?: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toDateString());
}

function formatDueDate(dueDate?: string | null): string {
  if (!dueDate) return '';
  const d = new Date(dueDate);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  return `${month}/${day}`;
}

export function ActionItemCard({
  item,
  onStatusToggle,
  onClick,
  showMeeting = true,
}: ActionItemCardProps) {
  const overdue = item.status !== 'done' && isOverdue(item.dueDate);
  const typeInfo = typeLabels[item.type];
  const statusInfo = statusLabels[item.status];

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3
        bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg
        hover:border-[#333] hover:bg-[var(--color-surface-hover)]
        transition-colors cursor-pointer
        ${overdue ? 'border-l-3 border-l-[var(--color-overdue)]' : ''}
      `}
      onClick={() => onClick?.(item)}
    >
      {/* Checkbox */}
      <button
        className={`
          w-[18px] h-[18px] rounded-full border-2 shrink-0 transition-colors
          flex items-center justify-center
          ${item.status === 'done'
            ? 'bg-[var(--color-success)] border-[var(--color-success)]'
            : 'border-[#444] hover:border-[var(--color-primary)]'
          }
        `}
        onClick={(e) => {
          e.stopPropagation();
          onStatusToggle?.(item);
        }}
      >
        {item.status === 'done' && (
          <span className="text-[10px] leading-none text-white">✓</span>
        )}
      </button>

      {/* Title */}
      <span
        className={`flex-1 text-sm ${
          item.status === 'done' ? 'line-through text-[var(--color-text-dim)]' : 'text-[var(--color-text)]'
        }`}
      >
        {item.title}
      </span>

      {/* Meta */}
      <div className="flex items-center gap-2">
        {showMeeting && item.meetingTitle && (
          <span className="text-[11px] text-[var(--color-text-dim)] flex items-center gap-1">
            {item.meetingColor && (
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ backgroundColor: item.meetingColor }}
              />
            )}
            {item.meetingTitle}
          </span>
        )}

        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${typeInfo.className}`}>
          {typeInfo.label}
        </span>

        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${statusInfo.className}`}>
          {statusInfo.label}
        </span>

        {item.dueDate && (
          <span
            className={`text-[11px] ${
              overdue ? 'text-[var(--color-overdue)] font-semibold' : 'text-[var(--color-text-muted)]'
            }`}
          >
            {formatDueDate(item.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
