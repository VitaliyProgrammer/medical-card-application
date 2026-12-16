import { api } from '../../shared/api/client';
import type { CurrentUser, LoginResponse, RegistrationRequest } from '../../shared/api/types';

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/api/auth/login', { email, password }),
  logout: (refreshToken: string) => api.post<void>('/api/auth/logout', { refreshToken }),
  register: (request: RegistrationRequest) => api.post<CurrentUser>('/api/auth/registration', request),
  forgotPassword: (email: string) => api.post<void>('/api/auth/forgot-password', { email }),
  resetPassword: (token: string, newPassword: string, confirmPassword: string) =>
    api.post<void>('/api/auth/reset-password', { token, newPassword, confirmPassword }),
  passwordSuggestion: () => api.get<{ password: string }>('/api/auth/password-suggestion'),
  currentUser: () => api.get<CurrentUser>('/api/users/me'),
};
