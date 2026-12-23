import {
  getAccessToken,
  clearAccessToken,
} from './tokenService'

const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8082/api'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  authenticated = true
): Promise<T> {
  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = authenticated ? getAccessToken() : null

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)

    if (
      response.status === 401 &&
      authenticated &&
      token &&
      token === getAccessToken()
    ) {
      clearAccessToken()
      window.dispatchEvent(new Event('novacrm:unauthorized'))
    }

    throw new ApiError(
      error?.message ||
      (response.status === 401
        ? 'Authentication required'
        : `HTTP error ${response.status}`),
      response.status
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
