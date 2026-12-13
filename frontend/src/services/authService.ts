import type { Credentials, LoginResult, RegistrationPayload, User } from '../types/api'
import { apiRequest } from './apiClient'

export const authService = {
  register(payload: RegistrationPayload): Promise<User> {
    return apiRequest<User>('/auth/register', {
      method: 'POST',
      body: payload,
    })
  },

  login(credentials: Credentials): Promise<LoginResult> {
    return apiRequest<LoginResult>('/auth/login', {
      method: 'POST',
      body: credentials,
    })
  },

  getMe(token: string): Promise<User> {
    return apiRequest<User>('/me', {
      method: 'GET',
      token,
    })
  },
}
