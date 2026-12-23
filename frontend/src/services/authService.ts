import { apiRequest } from './apiClient'

import type {
  AuthResponse,
  LoginRequest,
  User,
} from '../types/auth'

export function login(data: LoginRequest) {
  return apiRequest<AuthResponse>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(data),
    },
    false
  )
}

export function getCurrentUser() {
  return apiRequest<User>('/auth/me')
}
