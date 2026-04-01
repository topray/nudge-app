// Nudge — Shared Types (synced with rock-server/src/shared/types.ts)

export type ActionItemType = 'my_task' | 'follow_up';
export type ActionItemStatus = 'pending' | 'in_progress' | 'done';

export interface Meeting {
  id: string;
  title: string;
  color?: string;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MeetingNote {
  id: string;
  meetingId: string;
  date: string; // YYYY-MM-DD
  content: string;
  actionItems?: ActionItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ActionItem {
  id: string;
  title: string;
  description?: string | null;
  type: ActionItemType;
  status: ActionItemStatus;
  dueDate?: string | null;
  reminderAt?: string | null;
  assigneeName?: string | null;
  meetingNoteId?: string | null;
  meetingTitle?: string | null;
  meetingColor?: string | null;
  noteDate?: string | null;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardResponse {
  overdue: ActionItem[];
  today: ActionItem[];
  thisWeek: ActionItem[];
  meetingSummary: MeetingSummary[];
}

export interface MeetingSummary {
  meetingId: string;
  title: string;
  color?: string | null;
  pendingCount: number;
}

export interface ErrorResponse {
  error: {
    code: string;
    message: string;
    statusCode: number;
  };
}

// API Request types
export interface CreateMeetingRequest {
  title: string;
  color?: string;
}

export interface UpdateMeetingRequest {
  title?: string;
  color?: string;
  isArchived?: boolean;
}

export interface UpsertMeetingNoteRequest {
  content: string;
}

export interface CreateActionItemRequest {
  title: string;
  description?: string;
  type: ActionItemType;
  meetingNoteId?: string;
  dueDate?: string;
  reminderAt?: string;
  assigneeName?: string;
}

export interface UpdateActionItemRequest {
  title?: string;
  description?: string;
  type?: ActionItemType;
  status?: ActionItemStatus;
  dueDate?: string | null;
  reminderAt?: string | null;
  assigneeName?: string | null;
}

// API Query params
export type SortBy = 'due_date' | 'created_at' | 'status';
export type SortOrder = 'asc' | 'desc';

export interface ActionItemFilters {
  status?: ActionItemStatus;
  type?: ActionItemType;
  meetingId?: string;
  dueBefore?: string;
  dueAfter?: string;
  sortBy?: SortBy;
  order?: SortOrder;
}
