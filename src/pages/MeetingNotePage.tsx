import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi, actionItemsApi } from '@/api';
import { ActionItemCard } from '@/components/common/ActionItemCard';
import { EmptyState } from '@/components/common/EmptyState';
import type { CreateActionItemRequest } from '@/types';

export function MeetingNotePage() {
  const { meetingId } = useParams<{ meetingId: string }>();
  const queryClient = useQueryClient();

  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [content, setContent] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [newDueDate, setNewDueDate] = useState('');
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editDueDate, setEditDueDate] = useState('');

  // Fetch notes list
  const { data: notes = [] } = useQuery({
    queryKey: ['meeting-notes', meetingId],
    queryFn: () => meetingsApi.listNotes(meetingId!),
    enabled: !!meetingId,
  });

  // Fetch selected note (404 is OK for new notes)
  const { data: note } = useQuery({
    queryKey: ['meeting-note', meetingId, selectedDate],
    queryFn: () => meetingsApi.getNote(meetingId!, selectedDate).catch(() => null),
    enabled: !!meetingId && !!selectedDate,
  });

  // Sync editor content when note loads
  useEffect(() => {
    if (note) {
      setContent(note.content || '');
      setSavedNoteId(note.id);
    } else {
      setContent('');
      setSavedNoteId(null);
    }
  }, [note]);

  // Fetch action items for this meeting
  const { data: actionItems = [] } = useQuery({
    queryKey: ['action-items', { meetingId }],
    queryFn: () => actionItemsApi.list({ meetingId }),
    enabled: !!meetingId,
  });

  // Save note (upsert — creates if doesn't exist)
  const saveMutation = useMutation({
    mutationFn: () => meetingsApi.upsertNote(meetingId!, selectedDate, { content }),
    onSuccess: (savedNote) => {
      setSavedNoteId(savedNote.id);
      queryClient.invalidateQueries({ queryKey: ['meeting-notes', meetingId] });
      queryClient.invalidateQueries({ queryKey: ['meeting-note', meetingId, selectedDate] });
    },
  });

  // Create action item from selection
  const createActionItem = useMutation({
    mutationFn: (data: CreateActionItemRequest) => actionItemsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-items'] });
      setShowCreateModal(false);
      setSelectedText('');
    },
  });

  const handleTextSelection = () => {
    const selection = window.getSelection();
    const text = selection?.toString().trim();
    if (text && text.length > 0) {
      setSelectedText(text);
      setShowCreateModal(true);
    }
  };

  const handleCreateFromSelection = async (type: 'my_task' | 'follow_up') => {
    if (!selectedText) return;

    // If note hasn't been saved yet, save it first
    let noteId = savedNoteId;
    if (!noteId) {
      try {
        const savedNote = await meetingsApi.upsertNote(meetingId!, selectedDate, { content });
        noteId = savedNote.id;
        setSavedNoteId(noteId);
        queryClient.invalidateQueries({ queryKey: ['meeting-notes', meetingId] });
      } catch {
        // Create action item without note reference
      }
    }

    createActionItem.mutate({
      ...(noteId ? { meetingNoteId: noteId } : {}),
      title: selectedText,
      type,
      ...(newDueDate ? { dueDate: newDueDate } : {}),
    });
    setNewDueDate('');
  };

  // Update due date on existing item
  const updateDueDate = useMutation({
    mutationFn: ({ id, dueDate }: { id: string; dueDate: string | null }) =>
      actionItemsApi.update(id, { dueDate }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['action-items'] });
      setEditingItem(null);
      setEditDueDate('');
    },
  });

  // Date chips from notes
  const dates = notes.map((n) => n.date).sort().reverse();
  if (!dates.includes(selectedDate)) {
    dates.unshift(selectedDate);
  }

  const noteActionItems = actionItems.filter(
    (ai) => ai.meetingNoteId === note?.id
  );

  return (
    <div>
      {/* Date chips */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {dates.map((date) => (
          <button
            key={date}
            className={`px-3.5 py-1.5 rounded-md text-xs border transition-colors ${
              date === selectedDate
                ? 'bg-[var(--color-primary-bg)] text-[var(--color-primary-light)] border-[var(--color-primary)]/30'
                : 'bg-[#1a1a1e] text-[var(--color-text-muted)] border-transparent hover:bg-[#1e1e22]'
            }`}
            onClick={() => setSelectedDate(date)}
          >
            {formatDate(date)}
          </button>
        ))}
      </div>

      {/* Split layout: Editor + Action Items Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        {/* Markdown Editor */}
        <div className="bg-[var(--color-sidebar)] border border-[var(--color-border)] rounded-xl p-6 min-h-[400px]">
          {/* Toolbar */}
          <div className="flex gap-1 mb-4 pb-3 border-b border-[var(--color-border)]">
            <ToolbarBtn label="B" />
            <ToolbarBtn label="I" />
            <ToolbarBtn label="H" />
            <ToolbarBtn label="•" />
            <ToolbarBtn label="☐" />
            <div className="ml-auto flex items-center gap-2">
              {saveMutation.isSuccess && (
                <span className="text-xs text-[var(--color-success)]">✓ 저장됨</span>
              )}
              {saveMutation.isError && (
                <span className="text-xs text-[var(--color-overdue)]">저장 실패</span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  saveMutation.mutate();
                }}
                className="px-3 py-1.5 text-xs rounded-md bg-[var(--color-primary)] text-white hover:opacity-90 cursor-pointer select-none"
                disabled={saveMutation.isPending}
              >
                {saveMutation.isPending ? '저장 중...' : '저장'}
              </button>
            </div>
          </div>

          {/* Editor area */}
          <textarea
            className="w-full min-h-[350px] bg-transparent text-sm text-[#ccc] leading-relaxed resize-none focus:outline-none placeholder:text-[var(--color-text-dim)]"
            placeholder="미팅 메모를 작성하세요... (마크다운 지원)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onMouseUp={handleTextSelection}
          />
        </div>

        {/* Action Items Panel */}
        <div className="bg-[var(--color-sidebar)] border border-[var(--color-border)] rounded-xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-white">액션아이템</h3>
            <span className="text-xs text-[var(--color-text-dim)]">
              {noteActionItems.length}건
            </span>
          </div>

          {noteActionItems.length > 0 ? (
            <div className="space-y-2">
              {noteActionItems.map((item) => (
                <div key={item.id}>
                  <ActionItemCard
                    item={item}
                    showMeeting={false}
                    onClick={() => {
                      setEditingItem(editingItem === item.id ? null : item.id);
                      setEditDueDate(item.dueDate || '');
                    }}
                  />
                  {editingItem === item.id && (
                    <div className="mt-1 ml-8 flex items-center gap-2">
                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        className="px-2 py-1 text-xs bg-[#1a1a1e] border border-[var(--color-border)] rounded text-white focus:outline-none focus:border-[var(--color-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => updateDueDate.mutate({ id: item.id, dueDate: editDueDate || null })}
                        className="px-2 py-1 text-xs rounded bg-[var(--color-primary)] text-white hover:opacity-90"
                      >
                        저장
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon="⚡"
              title="아직 액션아이템이 없어요"
              description="메모에서 텍스트를 선택하면 액션아이템으로 만들 수 있어요"
            />
          )}
        </div>
      </div>

      {/* Text → Action Item Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
          <div className="bg-[var(--color-sidebar)] border border-[var(--color-border)] rounded-xl p-6 w-[400px] max-w-[90vw]">
            <h3 className="text-sm font-semibold text-white mb-3">⚡ 액션아이템으로 만들기</h3>
            <p className="text-sm text-[var(--color-text)] bg-[var(--color-primary)]/10 p-3 rounded-lg mb-4">
              "{selectedText}"
            </p>
            <div className="mb-4">
              <label className="text-xs text-[var(--color-text-muted)] mb-1 block">마감일 (선택)</label>
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#1a1a1e] border border-[var(--color-border)] rounded-lg text-white focus:outline-none focus:border-[var(--color-primary)]"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => handleCreateFromSelection('my_task')}
                className="flex-1 py-2 text-sm rounded-lg bg-[#1c2d1c] text-[#4ade80] hover:opacity-90"
              >
                내 할일
              </button>
              <button
                onClick={() => handleCreateFromSelection('follow_up')}
                className="flex-1 py-2 text-sm rounded-lg bg-[#2d2a1c] text-[#fbbf24] hover:opacity-90"
              >
                확인 요청
              </button>
            </div>
            <button
              onClick={() => setShowCreateModal(false)}
              className="w-full mt-3 py-2 text-sm text-[var(--color-text-muted)] hover:text-white"
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ToolbarBtn({ label }: { label: string }) {
  return (
    <button className="px-2 py-1 rounded text-xs text-[var(--color-text-muted)] hover:bg-[#1a1a1e] hover:text-[#aaa]">
      {label}
    </button>
  );
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
