'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

type CourseQueueResponse = {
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

export default function AdminCourseQueuePage() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined

  const [data, setData] = useState<CourseQueueResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMutating, setIsMutating] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadQueue = async () => {
    if (!token) return

    const params = new URLSearchParams({ status: 'PENDING_REVIEW' })
    const res = await fetch(`/api/dashboard/admin/courses?${params.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    const payload = await res.json().catch(() => null)
    if (!res.ok || !payload?.success) {
      throw new Error(payload?.message || 'Khong the tai course queue')
    }

    setData(payload.data)
  }

  useEffect(() => {
    if (!token) return

    const fetchQueue = async () => {
      try {
        setIsLoading(true)
        setError('')
        setSuccess('')
        await loadQueue()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai course queue')
      } finally {
        setIsLoading(false)
      }
    }

    fetchQueue()
  }, [token])

  const handleApprove = async (courseId: number) => {
    if (!token) return

    try {
      setIsMutating(true)
      setError('')
      setSuccess('')

      const res = await fetch(`/api/dashboard/admin/courses/${courseId}/approve`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Duyet khoa hoc that bai')
      }

      setSuccess('Da duyet khoa hoc thanh cong')
      await loadQueue()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Duyet khoa hoc that bai')
    } finally {
      setIsMutating(false)
    }
  }

  const handleReject = async (courseId: number) => {
    if (!token) return

    const reason = window.prompt('Nhap ly do tu choi khoa hoc:')
    if (!reason || !reason.trim()) return

    try {
      setIsMutating(true)
      setError('')
      setSuccess('')

      const res = await fetch(`/api/dashboard/admin/courses/${courseId}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason: reason.trim() }),
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Tu choi khoa hoc that bai')
      }

      setSuccess('Da tu choi khoa hoc thanh cong')
      await loadQueue()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Tu choi khoa hoc that bai')
    } finally {
      setIsMutating(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Course Queue</h3>
        <p className="mt-1 text-sm text-slate-500">Danh sach khoa hoc cho duyet (PENDING_REVIEW).</p>
      </section>

      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
      {success ? <p className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{success}</p> : null}

      <section className="rounded-lg bg-white shadow">
        <div className="border-b border-slate-200 px-6 py-4">
          <h4 className="text-base font-semibold text-slate-900">Khoa hoc can kiem duyet</h4>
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
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Hanh dong</th>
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
                  </td>
                  <td className="px-6 py-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleApprove(course.id)}
                        className="rounded-lg border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-700 disabled:opacity-50"
                      >
                        Duyet
                      </button>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleReject(course.id)}
                        className="rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-semibold text-rose-700 disabled:opacity-50"
                      >
                        Tu choi
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!isLoading && (data?.items || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-6 text-center text-slate-500">
                    Khong con khoa hoc nao trong course queue.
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
