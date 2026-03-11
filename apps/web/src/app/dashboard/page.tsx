'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function DashboardRedirectPage() {
  const { isLoading, isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isLoading) return

    if (!isAuthenticated) {
      router.replace('/auth/login')
      return
    }

    if (user?.role === 'ADMIN') {
      router.replace('/dashboard/admin')
      return
    }

    if (user?.role === 'INSTRUCTOR') {
      router.replace('/dashboard/instructor')
      return
    }

    router.replace('/dashboard/learner')
  }, [isAuthenticated, isLoading, router, user?.role])

  return (
    <div className="flex min-h-screen items-center justify-center bg-white">
      <p className="text-sm text-gray-500">Đang chuyển hướng dashboard...</p>
    </div>
  )
}
