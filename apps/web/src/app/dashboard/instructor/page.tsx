'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'

type InstructorOverviewResponse = {
  stats: {
    courses: number
    students: number
    total_reviews: number
    avg_rating: number
    pending_review: number
  }
  recent_activity: Array<{
    learner_name: string
    course_title: string
    enrolled_at: string
  }>
}

export default function InstructorDashboardOverview() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined
  const [data, setData] = useState<InstructorOverviewResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return

    const fetchOverview = async () => {
      try {
        setIsLoading(true)
        setError('')

        const res = await fetch('/api/dashboard/instructor/overview', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai tong quan')
        }

        setData(payload.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai tong quan')
      } finally {
        setIsLoading(false)
      }
    }

    fetchOverview()
  }, [token])

  const stats = useMemo(
    () =>
      data?.stats || {
        courses: 0,
        students: 0,
        total_reviews: 0,
        avg_rating: 0,
        pending_review: 0,
      },
    [data]
  )

  return (
    <div className="mx-auto max-w-7xl">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Tong quan</h3>
        <p className="mt-1 text-sm text-slate-500">Nhanh chong theo doi khoa hoc, hoc vien va hoat dong moi nhat.</p>

        {error ? <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

        <div className="mb-8 mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Khoa hoc cua toi</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.courses}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Hoc vien tong cong</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.students}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Danh gia</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.total_reviews}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Diem trung binh</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {isLoading ? '...' : `${stats.avg_rating.toFixed(1)}/5`}
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-white shadow">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-bold text-gray-900">Trang thai duyet khoa hoc</h2>
            <Link
              href="/dashboard/instructor/courses"
              className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
            >
              Quan ly khoa hoc
            </Link>
          </div>
          <div className="p-6 text-sm text-slate-700">
            So khoa hoc dang cho duyet: <span className="font-semibold">{isLoading ? '...' : stats.pending_review}</span>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-white shadow">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-xl font-bold text-gray-900">Hoat dong gan day</h2>
          </div>
          <div className="divide-y">
            {(data?.recent_activity || []).length === 0 ? (
              <div className="px-6 py-4 text-sm text-gray-500">Chua co hoat dong nao.</div>
            ) : (
              data?.recent_activity.map((item, index) => (
                <div key={`${item.learner_name}-${index}`} className="px-6 py-4">
                  <p className="text-sm font-medium text-gray-900">
                    {item.learner_name} da dang ky khoa hoc "{item.course_title}"
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {new Date(item.enrolled_at).toLocaleString('vi-VN')}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
