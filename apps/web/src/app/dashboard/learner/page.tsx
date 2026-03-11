'use client'

import { useAuth, useRequireRole } from '@/hooks/useAuth'
import Link from 'next/link'
import { signOut } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'

type LearnerOverviewResponse = {
  stats: {
    enrolled_courses: number
    completed_lessons: number
    avg_progress_pct: number
  }
  courses: Array<{
    enrollment_id: number
    course_id: number
    title: string
    progress_pct: number
    total_lessons: number
    completed_lessons: number
    enrolled_at: string
  }>
}

export default function LearnerDashboard() {
  const { user, isLoading, session } = useAuth()
  const { hasAccess } = useRequireRole(['LEARNER'])
  const token = (session?.user as any)?.accessToken as string | undefined
  const [data, setData] = useState<LearnerOverviewResponse | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token || !hasAccess) return

    const fetchOverview = async () => {
      try {
        setError('')

        const res = await fetch('/api/dashboard/learner/overview', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai dashboard hoc vien')
        }

        setData(payload.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai dashboard hoc vien')
      }
    }

    fetchOverview()
  }, [token, hasAccess])

  const stats = useMemo(
    () =>
      data?.stats || {
        enrolled_courses: 0,
        completed_lessons: 0,
        avg_progress_pct: 0,
      },
    [data]
  )

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-300 border-t-blue-600 mx-auto"></div>
          <p className="text-lg text-gray-600">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-red-600 mb-4">Truy cập bị từ chối</h1>
          <p className="text-gray-600 mb-6">Bạn không có quyền truy cập trang này</p>
          <Link href="/" className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-6 py-4 sm:px-8 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Học viên</h1>
            <p className="text-sm text-gray-500 mt-1">Chào mừng, {user?.name || 'Học viên'}!</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.email}</p>
              <p className="text-xs text-gray-500">Role: Học viên</p>
            </div>
            <Link
              href="/profile"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Profile
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/auth/login' })}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Dang xuat
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-8">
        {error ? <p className="mb-6 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 4.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM5 9a4 4 0 118 0 4 4 0 01-8 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Khóa học đã đăng ký</p>
                <p className="text-3xl font-bold text-gray-900">{stats.enrolled_courses}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Bài học hoàn thành</p>
                <p className="text-3xl font-bold text-gray-900">{stats.completed_lessons}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Tiến độ trung bình</p>
                <p className="text-3xl font-bold text-gray-900">{stats.avg_progress_pct}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Courses Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Khóa học của tôi</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(data?.courses || []).map((course) => (
                <div key={course.enrollment_id} className="border border-gray-200 rounded-lg hover:shadow-lg transition p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{course.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Hoan thanh {course.completed_lessons} bai hoc tu {course.total_lessons}
                      </p>
                    </div>
                  </div>
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-600">Tien do</span>
                      <span className="text-sm font-bold text-blue-600">{course.progress_pct}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(0, course.progress_pct))}%` }}
                      ></div>
                    </div>
                  </div>
                  <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
                    Tiep tuc hoc
                  </button>
                </div>
              ))}

              {(data?.courses || []).length === 0 ? (
                <p className="text-sm text-gray-500">Ban chua dang ky khoa hoc nao.</p>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
