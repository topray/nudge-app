import { apiClient } from './client';
import type {
  Meeting,
  MeetingNote,
  CreateMeetingRequest,
  UpdateMeetingRequest,
  UpsertMeetingNoteRequest,
} from '@/types';

export const meetingsApi = {
  list: () =>
    apiClient.get<Meeting[]>('/meetings').then((r) => r.data),

  create: (data: CreateMeetingRequest) =>
    apiClient.post<Meeting>('/meetings', data).then((r) => r.data),

  update: (id: string, data: UpdateMeetingRequest) =>
    apiClient.patch<Meeting>(`/meetings/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/meetings/${id}`),

  // Notes
  listNotes: (meetingId: string) =>
    apiClient.get<MeetingNote[]>(`/meetings/${meetingId}/notes`).then((r) => r.data),

  getNote: (meetingId: string, date: string) =>
    apiClient.get<MeetingNote>(`/meetings/${meetingId}/notes/${date}`).then((r) => r.data),

  upsertNote: (meetingId: string, date: string, data: UpsertMeetingNoteRequest) =>
    apiClient.put<MeetingNote>(`/meetings/${meetingId}/notes/${date}`, data).then((r) => r.data),
};
