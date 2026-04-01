import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { actionItemsApi } from '@/api';
import { StatCard } from '@/components/common/StatCard';
import { ActionItemCard } from '@/components/common/ActionItemCard';
import { EmptyState } from '@/components/common/EmptyState';
import type { ActionItem, ActionItemStatus } from '@/types';

function getCompletionRate(items: {
  overdue: ActionItem[];
  today: ActionItem[];
  thisWeek: ActionItem[];
}): number {
  const total = items.overdue.length + items.today.length + items.thisWeek.length;
  if (total === 0) return 100;
  const done = [...items.overdue, ...items.today, ...items.thisWeek].filter(
    (i) => i.status === 'done'
  ).length;
  return Math.round((done / total) * 100);
}

export function DashboardPage() {
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: actionItemsApi.dashboard,
  });

  const queryClient = useQueryClient();

  const statusToggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      actionItemsApi.update(id, { status: status as ActionItemStatus }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['action-items'] });
    },
  });

  const handleStatusToggle = (item: ActionItem) => {
    const nextStatus = item.status === 'done' ? 'pending' : 'done';
    statusToggleMutation.mutate({ id: item.id, status: nextStatus });
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="h-8 w-48 bg-[var(--color-surface)] rounded" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-[var(--color-surface)] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const completionRate = getCompletionRate(data);
  const overdueCount = data.overdue.length;

  return (
    <div>
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-white mb-1">대시보드</h1>
        <p className="text-sm text-[var(--color-text-muted)]">오늘의 할 일을 확인하세요</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="오버듀" value={overdueCount} variant="overdue" />
        <StatCard label="오늘 마감" value={data.today.length} />
        <StatCard label="이번 주" value={data.thisWeek.length} />
        <StatCard label="완료율" value={completionRate} variant="success" />
      </div>

      {/* Overdue Section */}
      {data.overdue.length > 0 && (
        <section className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold text-[var(--color-overdue)]">
              🔴 오버듀 ({data.overdue.length})
            </h2>
          </div>
          <div className="space-y-2">
            {data.overdue.map((item) => (
              <ActionItemCard
                key={item.id}
                item={item}
                onStatusToggle={handleStatusToggle}
              />
            ))}
          </div>
        </section>
      )}

      {/* Today Section */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-sm font-semibold text-[#ddd]">오늘 할 일 ({data.today.length})</h2>
        </div>
        {data.today.length > 0 ? (
          <div className="space-y-2">
            {data.today.map((item) => (
              <ActionItemCard
                key={item.id}
                item={item}
                onStatusToggle={handleStatusToggle}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🎉"
            title="다 끝냈어요!"
            description="오늘 할 일을 모두 완료했습니다"
          />
        )}
      </section>

      {/* Meeting Summary */}
      {data.meetingSummary.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-[#ddd] mb-4">미팅별 미해결</h2>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {data.meetingSummary
              .filter((m) => m.pendingCount > 0)
              .map((meeting) => (
                <div
                  key={meeting.meetingId}
                  className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 hover:border-[#333] transition-colors cursor-pointer"
                  onClick={() => navigate(`/meetings/${meeting.meetingId}`)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: meeting.color || '#666' }}
                    />
                    <span className="text-xs text-[var(--color-text-muted)] truncate">
                      {meeting.title}
                    </span>
                  </div>
                  <span className="text-xl font-bold text-white">{meeting.pendingCount}</span>
                  <span className="text-xs text-[var(--color-text-dim)] ml-1">건 미해결</span>
                </div>
              ))}
          </div>
        </section>
      )}
    </div>
  );
}
