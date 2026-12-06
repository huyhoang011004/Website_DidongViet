import { getOrRefreshAccessToken, httpClient } from '@/lib/http-client';
import type { User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message?: string;
  accessToken: string;
  refreshToken?: string;
}

export interface ProfileResponse {
  success: boolean;
  data: User;
}

export const authService = {
  login: (payload: LoginPayload) =>
    httpClient.post<LoginResponse>('/auth/login', payload),

  refresh: async (): Promise<{ accessToken: string | null }> => {
    const accessToken = await getOrRefreshAccessToken();
    return { accessToken };
  },

  logout: () => httpClient.post<{ success: boolean }>('/auth/logout'),

  getProfile: () => httpClient.get<ProfileResponse>('/accounts/profile'),
};
