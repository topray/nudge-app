import { apiClient } from './client';
import type {
  ActionItem,
  ActionItemFilters,
  CreateActionItemRequest,
  UpdateActionItemRequest,
  DashboardResponse,
} from '@/types';

export const actionItemsApi = {
  list: (filters?: ActionItemFilters) =>
    apiClient.get<ActionItem[]>('/action-items', { params: filters }).then((r) => r.data),

  create: (data: CreateActionItemRequest) =>
    apiClient.post<ActionItem>('/action-items', data).then((r) => r.data),

  update: (id: string, data: UpdateActionItemRequest) =>
    apiClient.patch<ActionItem>(`/action-items/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    apiClient.delete(`/action-items/${id}`),

  dashboard: () =>
    apiClient.get<DashboardResponse>('/dashboard').then((r) => r.data),
};
