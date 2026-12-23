import {
  useState,
  useEffect,
  useCallback,
} from 'react'

import type { ReactNode } from 'react'
import type { User, LoginRequest } from '../types/auth'

import { AuthContext } from './AuthContext'
import { login as authenticate } from '../services/authService'

import {
  setAccessToken,
  clearAccessToken,
} from '../services/tokenService'

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)

  const [expiresAt, setExpiresAt] =
    useState<number | null>(null)

  const logout = useCallback(() => {
    clearAccessToken()
    setUser(null)
    setExpiresAt(null)
  }, [])

  async function login(credentials: LoginRequest) {
    const response = await authenticate(credentials)

    setAccessToken(response.accessToken)
    setUser(response.user)

    setExpiresAt(
      Date.now() + response.expiresIn * 1000
    )
  }

  useEffect(() => {
    window.addEventListener(
      'novacrm:unauthorized',
      logout
    )

    return () => {
      window.removeEventListener(
        'novacrm:unauthorized',
        logout
      )
    }
  }, [logout])

  useEffect(() => {
    if (expiresAt === null) return

    const remaining = expiresAt - Date.now()

    if (remaining <= 0) {
      logout()
      return
    }

    const timer = window.setTimeout(
      logout,
      remaining
    )

    return () => window.clearTimeout(timer)
  }, [expiresAt, logout])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        isAdmin: user?.role === 'ADMIN',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
