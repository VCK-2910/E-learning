'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

type AdminOverviewResponse = {
  stats: {
    total_users: number
    total_learners: number
    total_instructors: number
    total_courses: number
    pending_courses: number
    published_courses: number
    rejected_courses: number
    total_students: number
  }
  recent_users: Array<{
    id: string
    full_name: string
    email: string
    role: string
    status: string
    created_at: string
  }>
}

export default function AdminDashboardOverview() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined

  const [data, setData] = useState<AdminOverviewResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return

    const fetchOverview = async () => {
      try {
        setIsLoading(true)
        setError('')

        const res = await fetch('/api/dashboard/admin/overview', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai dashboard admin')
        }

        setData(payload.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai dashboard admin')
      } finally {
        setIsLoading(false)
      }
    }

    fetchOverview()
  }, [token])

  const stats =
    data?.stats ||
    ({
      total_users: 0,
      total_learners: 0,
      total_instructors: 0,
      total_courses: 0,
      pending_courses: 0,
      published_courses: 0,
      rejected_courses: 0,
      total_students: 0,
    } as AdminOverviewResponse['stats'])

  return (
    <div className="mx-auto max-w-7xl">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Tong quan he thong</h3>
        <p className="mt-1 text-sm text-slate-500">Theo doi nhanh cac chi so van hanh cua nen tang.</p>

        {error ? <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-4">
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Tong nguoi dung</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.total_users}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Tong khoa hoc</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{isLoading ? '...' : stats.total_courses}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Khoa hoc cho duyet</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">{isLoading ? '...' : stats.pending_courses}</p>
          </div>
          <div className="rounded-lg bg-white p-6 shadow">
            <p className="text-sm font-medium text-gray-600">Tong hoc vien dang hoc</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{isLoading ? '...' : stats.total_students}</p>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Link
            href="/dashboard/admin/courses"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Mo Quan ly khoa hoc
          </Link>
        </div>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-slate-200 px-6 py-4">
            <h4 className="text-base font-semibold text-slate-900">Ty le nguoi dung</h4>
          </div>
          <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
            <div className="flex items-center justify-between">
              <span>Hoc vien</span>
              <span className="font-semibold">{stats.total_learners}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Giang vien</span>
              <span className="font-semibold">{stats.total_instructors}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Khoa hoc da xuat ban</span>
              <span className="font-semibold text-emerald-700">{stats.published_courses}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Khoa hoc bi tu choi</span>
              <span className="font-semibold text-rose-700">{stats.rejected_courses}</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg bg-white shadow">
          <div className="border-b border-slate-200 px-6 py-4">
            <h4 className="text-base font-semibold text-slate-900">Nguoi dung moi gan day</h4>
          </div>
          <div className="divide-y divide-slate-100">
            {(data?.recent_users || []).map((u) => (
              <div key={u.id} className="px-6 py-4">
                <p className="font-medium text-slate-900">{u.full_name}</p>
                <p className="text-sm text-slate-500">{u.email}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {u.role} · {u.status} · {new Date(u.created_at).toLocaleDateString('vi-VN')}
                </p>
              </div>
            ))}

            {!isLoading && (data?.recent_users || []).length === 0 ? (
              <p className="px-6 py-4 text-sm text-slate-500">Chua co nguoi dung moi.</p>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  )
}
