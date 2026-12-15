import { httpClient } from '../../../core/api/httpClient';
import type { AuthUser, ChangePasswordPayload,LoginPayload, LoginResponse } from '../types/auth.types';

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await httpClient.post<LoginResponse>('/auth/login', payload);
    return data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<void> {
    await httpClient.post('/auth/change-password', payload);
  },
  
  async getProfile(): Promise<AuthUser> {
    const { data } = await httpClient.get<{ ok: boolean; data: AuthUser }>('/auth/me');
    return data.data;
  },
};