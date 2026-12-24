export type Role = 'ADMIN' | 'USER' | 'DEMO'

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  role: Role
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  user: User
}
