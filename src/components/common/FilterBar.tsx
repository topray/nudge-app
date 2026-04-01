import type { ActionItemStatus, ActionItemType, SortBy, SortOrder } from '@/types';

interface FilterBarProps {
  status?: ActionItemStatus;
  type?: ActionItemType;
  meetingId?: string;
  sortBy: SortBy;
  order: SortOrder;
  meetings: { id: string; title: string; color?: string }[];
  onStatusChange: (status?: ActionItemStatus) => void;
  onTypeChange: (type?: ActionItemType) => void;
  onMeetingChange: (meetingId?: string) => void;
  onSortChange: (sortBy: SortBy, order: SortOrder) => void;
}

const statusOptions: { value: ActionItemStatus | ''; label: string }[] = [
  { value: '', label: '전체 상태' },
  { value: 'pending', label: '대기' },
  { value: 'in_progress', label: '진행중' },
  { value: 'done', label: '완료' },
];

const typeOptions: { value: ActionItemType | ''; label: string }[] = [
  { value: '', label: '전체 타입' },
  { value: 'my_task', label: '내 할일' },
  { value: 'follow_up', label: '확인 요청' },
];

const sortOptions: { value: SortBy; label: string }[] = [
  { value: 'due_date', label: '마감일순' },
  { value: 'created_at', label: '생성일순' },
  { value: 'status', label: '상태순' },
];

export function FilterBar({
  status,
  type,
  meetingId,
  sortBy,
  order,
  meetings,
  onStatusChange,
  onTypeChange,
  onMeetingChange,
  onSortChange,
}: FilterBarProps) {
  const selectClass =
    'bg-[var(--color-surface)] border border-[var(--color-border)] rounded-md px-3 py-1.5 text-xs text-[var(--color-text)] focus:outline-none focus:border-[var(--color-primary)]';

  return (
    <div className="flex flex-wrap items-center gap-3 mb-6">
      <select
        className={selectClass}
        value={status || ''}
        onChange={(e) => onStatusChange((e.target.value || undefined) as ActionItemStatus | undefined)}
      >
        {statusOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={type || ''}
        onChange={(e) => onTypeChange((e.target.value || undefined) as ActionItemType | undefined)}
      >
        {typeOptions.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>

      <select
        className={selectClass}
        value={meetingId || ''}
        onChange={(e) => onMeetingChange(e.target.value || undefined)}
      >
        <option value="">전체 미팅</option>
        {meetings.map((m) => (
          <option key={m.id} value={m.id}>{m.title}</option>
        ))}
      </select>

      <div className="ml-auto flex items-center gap-2">
        <select
          className={selectClass}
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as SortBy, order)}
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <button
          className="text-[var(--color-text-muted)] hover:text-white text-xs px-2 py-1.5 rounded-md border border-[var(--color-border)]"
          onClick={() => onSortChange(sortBy, order === 'asc' ? 'desc' : 'asc')}
        >
          {order === 'asc' ? '↑' : '↓'}
        </button>
      </div>
    </div>
  );
}
