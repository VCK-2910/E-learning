'use client'

import { useSession } from 'next-auth/react'

export type UserRole = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN'

const ROLE_PRIORITY: Record<UserRole, number> = {
  LEARNER: 1,
  INSTRUCTOR: 2,
  ADMIN: 3,
}

export function hasRoleAccess(currentRole: UserRole, requiredRole: UserRole) {
  return ROLE_PRIORITY[currentRole] >= ROLE_PRIORITY[requiredRole]
}

export function useAuth() {
  const { data: session, status } = useSession()

  const user = session?.user && {
    id: (session.user as any).id,
    email: session.user.email,
    name: session.user.name,
    role: (session.user as any).role as UserRole,
    avatar: session.user.image,
  }

  return {
    user,
    isLoading: status === 'loading',
    isAuthenticated: status === 'authenticated',
    session,
  }
}

export function useRequireRole(allowedRoles: UserRole[]) {
  const { user, isAuthenticated } = useAuth()

  return {
    hasAccess: isAuthenticated && user && allowedRoles.some((requiredRole) => hasRoleAccess(user.role, requiredRole)),
    user,
    isAuthenticated,
  }
}
