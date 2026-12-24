import type { User } from '../types/auth'

export function getInitials(user: User | null): string {
  if (!user) return '?'

  return (
    user.firstName.charAt(0) +
    user.lastName.charAt(0)
  ).toUpperCase()
}

export function getFullName(user: User | null): string {
  if (!user) return 'Unknown user'

  return `${user.firstName} ${user.lastName}`
}

export function getRoleLabel(user: User | null): string {
  if (!user) return ''

  if (user.role === 'DEMO') return 'Demo - Read Only'

  return user.role === 'ADMIN'
    ? 'Administrator'
    : 'User'
}
