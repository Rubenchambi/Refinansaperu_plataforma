import { httpClient } from '../../../core/api/httpClient';
import type {
  CreateUserPayload,
  PaginatedUsersResponse,
  UpdateUserPayload,
  UserFilterQuery,
  UserItem,
  UserKpiStats,
} from '../types/user.types';

export const userService = {
  async getAll(filters: UserFilterQuery): Promise<PaginatedUsersResponse> {
    const params: Record<string, string | number> = {
      page: filters.page,
      limit: filters.limit,
    };
    if (filters.search) params.search = filters.search;
    if (filters.role) params.role = filters.role;
    if (filters.estado) params.estado = filters.estado;

    const { data } = await httpClient.get<{ ok: boolean; data: PaginatedUsersResponse }>('/users', {
      params,
    });
    return data.data;
  },

  async getStats(): Promise<UserKpiStats> {
    const { data } = await httpClient.get<{ ok: boolean; data: UserKpiStats }>('/users/stats');
    return data.data;
  },

  async create(payload: CreateUserPayload): Promise<UserItem> {
    const { data } = await httpClient.post<{ ok: boolean; data: UserItem }>('/users', payload);
    return data.data;
  },

  async update(id: number, payload: UpdateUserPayload): Promise<UserItem> {
    const { data } = await httpClient.put<{ ok: boolean; data: UserItem }>(`/users/${id}`, payload);
    return data.data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/users/${id}`);
  },

  async unlockAccount(id: number): Promise<void> {
    await httpClient.post(`/users/${id}/unlock`);
  },

  async resetTemporaryPassword(id: number, temporaryPassword?: string): Promise<string> {
    const { data } = await httpClient.post<{
      ok: boolean;
      data: { temporaryPassword: string };
    }>(`/users/${id}/reset-password`, temporaryPassword ? { temporaryPassword } : {});
    return data.data.temporaryPassword;
  },
};