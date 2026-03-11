'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

type AdminCoursesResponse = {
  stats: {
    total_courses: number
    pending_courses: number
    published_courses: number
    rejected_courses: number
  }
  items: Array<{
    id: number
    title: string
    status: string
    instructor_name: string
    updated_at: string
    reject_reason: string
  }>
}

const courseStatusOptions = ['ALL', 'DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED', 'ARCHIVED'] as const
type CourseStatusFilter = (typeof courseStatusOptions)[number]

export default function AdminCourseManagementPage() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined

  const [data, setData] = useState<AdminCoursesResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState<CourseStatusFilter>('ALL')

  useEffect(() => {
    if (!token) return

    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError('')

        const params = new URLSearchParams({ status: statusFilter })

        const res = await fetch(`/api/dashboard/admin/courses?${params.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai quan ly khoa hoc')
        }

        setData(payload.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai quan ly khoa hoc')
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [token, statusFilter])

  const stats =
    data?.stats ||
    ({
      total_courses: 0,
      pending_courses: 0,
      published_courses: 0,
      rejected_courses: 0,
    } as AdminCoursesResponse['stats'])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Quan ly khoa hoc</h3>
        <p className="mt-1 text-sm text-slate-500">Theo doi tat ca khoa hoc theo trang thai. Khoa hoc cho duyet duoc tach rieng o Course Queue.</p>

        <div className="mt-3">
          <Link
            href="/dashboard/admin/course_queue"
            className="inline-flex rounded-lg bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600"
          >
            Mo Course Queue
          </Link>
        </div>

        <div className="mt-4 max-w-xs">
          <label className="mb-1 block text-sm font-medium text-slate-700">Loc theo trang thai</label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as CourseStatusFilter)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
          >
            {courseStatusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </section>

      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

      <section className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Tong khoa hoc</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.total_courses}</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Cho duyet</p>
          <p className="mt-2 text-3xl font-bold text-amber-600">{isLoading ? '...' : stats.pending_courses}</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Da xuat ban</p>
          <p className="mt-2 text-3xl font-bold text-emerald-700">{isLoading ? '...' : stats.published_courses}</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Bi tu choi</p>
          <p className="mt-2 text-3xl font-bold text-rose-700">{isLoading ? '...' : stats.rejected_courses}</p>
        </div>
      </section>

      <section className="rounded-lg bg-white shadow">
        <div className="border-b border-slate-200 px-6 py-4">
          <h4 className="text-base font-semibold text-slate-900">Danh sach khoa hoc</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">ID</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Khoa hoc</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Giang vien</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Cap nhat</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Trang thai</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.items || []).map((course) => (
                <tr key={course.id}>
                  <td className="px-6 py-3 text-slate-700">#{course.id}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{course.title}</td>
                  <td className="px-6 py-3 text-slate-700">{course.instructor_name}</td>
                  <td className="px-6 py-3 text-slate-700">{new Date(course.updated_at).toLocaleDateString('vi-VN')}</td>
                  <td className="px-6 py-3">
                    <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">
                      {course.status}
                    </span>
                    {course.status === 'REJECTED' && course.reject_reason ? (
                      <p className="mt-1 text-xs text-rose-600">Ly do: {course.reject_reason}</p>
                    ) : null}
                  </td>
                </tr>
              ))}

              {!isLoading && (data?.items || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-slate-500">
                    Khong co khoa hoc nao theo bo loc da chon.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
