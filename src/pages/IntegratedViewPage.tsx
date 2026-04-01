import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { actionItemsApi } from '@/api';
import { FilterBar } from '@/components/common/FilterBar';
import { ActionItemCard } from '@/components/common/ActionItemCard';
import { EmptyState } from '@/components/common/EmptyState';
import type {
  ActionItemFilters,
  ActionItemStatus,
  ActionItem,
  Meeting,
} from '@/types';

interface IntegratedViewPageProps {
  meetings: Meeting[];
}

export function IntegratedViewPage({ meetings }: IntegratedViewPageProps) {
  const [filters, setFilters] = useState<ActionItemFilters>({
    sortBy: 'due_date',
    order: 'asc',
  });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['action-items', filters],
    queryFn: () => actionItemsApi.list(filters),
  });

  const queryClient = useQueryClient();

  const statusToggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      actionItemsApi.update(id, { status: status as ActionItemStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-items'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const handleStatusToggle = (item: ActionItem) => {
    const nextStatus = item.status === 'done' ? 'pending' : 'done';
    statusToggleMutation.mutate({ id: item.id, status: nextStatus });
  };

  // Group by section: overdue → today → this week → done
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const weekEnd = new Date(now);
  weekEnd.setDate(weekEnd.getDate() + (7 - weekEnd.getDay()));
  const weekEndStr = weekEnd.toISOString().split('T')[0];

  const sections = {
    overdue: items.filter(
      (i) => i.status !== 'done' && i.dueDate && i.dueDate < todayStr
    ),
    today: items.filter(
      (i) => i.status !== 'done' && i.dueDate === todayStr
    ),
    thisWeek: items.filter(
      (i) =>
        i.status !== 'done' &&
        i.dueDate &&
        i.dueDate > todayStr &&
        i.dueDate <= weekEndStr
    ),
    noDue: items.filter(
      (i) => i.status !== 'done' && !i.dueDate
    ),
    done: items.filter((i) => i.status === 'done'),
  };

  const [showDone, setShowDone] = useState(false);

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-white mb-1">통합 뷰</h1>
        <p className="text-sm text-[var(--color-text-muted)]">
          모든 액션아이템을 한 곳에서 ({items.length}건)
        </p>
      </div>

      <FilterBar
        status={filters.status}
        type={filters.type}
        meetingId={filters.meetingId}
        sortBy={filters.sortBy || 'due_date'}
        order={filters.order || 'asc'}
        meetings={meetings}
        onStatusChange={(status) => setFilters((f) => ({ ...f, status }))}
        onTypeChange={(type) => setFilters((f) => ({ ...f, type }))}
        onMeetingChange={(meetingId) => setFilters((f) => ({ ...f, meetingId }))}
        onSortChange={(sortBy, order) => setFilters((f) => ({ ...f, sortBy, order }))}
      />

      {isLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-[var(--color-surface)] rounded-lg animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon="✅"
          title="액션아이템이 없어요"
          description="미팅 노트에서 텍스트를 선택하면 액션아이템으로 만들 수 있어요"
        />
      ) : (
        <div className="space-y-6">
          {/* Overdue */}
          {sections.overdue.length > 0 && (
            <Section title={`🔴 오버듀 (${sections.overdue.length})`} titleColor="text-[var(--color-overdue)]">
              {sections.overdue.map((item) => (
                <ActionItemCard key={item.id} item={item} onStatusToggle={handleStatusToggle} />
              ))}
            </Section>
          )}

          {/* Today */}
          {sections.today.length > 0 && (
            <Section title={`오늘 (${sections.today.length})`}>
              {sections.today.map((item) => (
                <ActionItemCard key={item.id} item={item} onStatusToggle={handleStatusToggle} />
              ))}
            </Section>
          )}

          {/* This Week */}
          {sections.thisWeek.length > 0 && (
            <Section title={`이번 주 (${sections.thisWeek.length})`}>
              {sections.thisWeek.map((item) => (
                <ActionItemCard key={item.id} item={item} onStatusToggle={handleStatusToggle} />
              ))}
            </Section>
          )}

          {/* No Due Date */}
          {sections.noDue.length > 0 && (
            <Section title={`기한 미정 (${sections.noDue.length})`}>
              {sections.noDue.map((item) => (
                <ActionItemCard key={item.id} item={item} onStatusToggle={handleStatusToggle} />
              ))}
            </Section>
          )}

          {/* Done — collapsible */}
          {sections.done.length > 0 && (
            <div>
              <button
                className="text-sm text-[var(--color-text-muted)] hover:text-white mb-3 flex items-center gap-1"
                onClick={() => setShowDone(!showDone)}
              >
                <span className="text-xs">{showDone ? '▼' : '▶'}</span>
                완료 ({sections.done.length})
              </button>
              {showDone && (
                <div className="space-y-2">
                  {sections.done.map((item) => (
                    <ActionItemCard key={item.id} item={item} onStatusToggle={handleStatusToggle} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  titleColor = 'text-[#ddd]',
  children,
}: {
  title: string;
  titleColor?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className={`text-sm font-semibold ${titleColor} mb-3`}>{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}
