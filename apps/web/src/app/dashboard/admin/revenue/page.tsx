'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'

type RevenuePeriod = '7D' | '30D' | 'THIS_MONTH' | 'CUSTOM'
type PayoutStatus = 'ALL' | 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED' | 'CANCELLED'

type AdminRevenueResponse = {
  summary: {
    gmv_monthly: number
    platform_revenue_monthly: number
    paid_orders_monthly: number
    payout_pending: number
  }
  revenue_trend: Array<{
    date: string
    gmv: number
  }>
  top_courses: Array<{
    course_id: number
    course_title: string
    orders_count: number
    gmv: number
  }>
  recent_orders: Array<{
    id: string
    learner_name: string
    learner_email: string
    course_title: string
    amount: number
    payment_method: string
    paid_at: string | null
  }>
  filter: {
    period: RevenuePeriod
    from: string
    to: string
  }
}

type AdminPayoutResponse = {
  items: Array<{
    id: number
    instructor_id: string
    instructor_name: string
    instructor_email: string
    amount: number
    status: PayoutStatus
    requested_at: string | null
    processed_at: string | null
    transaction_ref: string
    reject_reason: string
    admin_note: string
  }>
}

export default function AdminRevenuePage() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined

  const [data, setData] = useState<AdminRevenueResponse | null>(null)
  const [payouts, setPayouts] = useState<AdminPayoutResponse['items']>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isPayoutLoading, setIsPayoutLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [processingPayoutId, setProcessingPayoutId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [payoutError, setPayoutError] = useState('')
  const [period, setPeriod] = useState<RevenuePeriod>('30D')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [payoutStatus, setPayoutStatus] = useState<PayoutStatus>('PENDING')

  useEffect(() => {
    if (!token) return

    if (period === 'CUSTOM' && (!fromDate || !toDate)) {
      return
    }

    const fetchRevenue = async () => {
      try {
        setIsLoading(true)
        setError('')

        const query = new URLSearchParams({ period })
        if (period === 'CUSTOM') {
          query.set('from', fromDate)
          query.set('to', toDate)
        }

        const res = await fetch(`/api/dashboard/admin/revenue?${query.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai du lieu doanh thu')
        }

        setData(payload.data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai du lieu doanh thu')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRevenue()
  }, [token, period, fromDate, toDate])

  useEffect(() => {
    if (!token) return

    const fetchPayouts = async () => {
      try {
        setIsPayoutLoading(true)
        setPayoutError('')

        const query = new URLSearchParams({ status: payoutStatus })
        const res = await fetch(`/api/dashboard/admin/payouts?${query.toString()}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai du lieu payout')
        }

        setPayouts(payload.data?.items || [])
      } catch (err) {
        setPayoutError(err instanceof Error ? err.message : 'Khong the tai du lieu payout')
      } finally {
        setIsPayoutLoading(false)
      }
    }

    fetchPayouts()
  }, [token, payoutStatus])

  const summary =
    data?.summary ||
    ({
      gmv_monthly: 0,
      platform_revenue_monthly: 0,
      paid_orders_monthly: 0,
      payout_pending: 0,
    } as AdminRevenueResponse['summary'])

  const maxTrendValue = useMemo(() => {
    const values = (data?.revenue_trend || []).map((item) => item.gmv)
    return values.length ? Math.max(...values, 1) : 1
  }, [data?.revenue_trend])

  const currency = (value: number) => `${value.toLocaleString('vi-VN')} VND`

  const selectedRangeLabel = useMemo(() => {
    if (!data?.filter) return ''
    const from = new Date(data.filter.from).toLocaleDateString('vi-VN')
    const to = new Date(data.filter.to).toLocaleDateString('vi-VN')
    return `${from} - ${to}`
  }, [data?.filter])

  const exportRecentOrdersCsv = () => {
    const orders = data?.recent_orders || []
    if (orders.length === 0) return

    setIsExporting(true)
    const headers = ['order_id', 'learner_name', 'learner_email', 'course_title', 'amount', 'payment_method', 'paid_at']
    const escape = (value: string | number | null) => {
      const raw = value == null ? '' : String(value)
      return `"${raw.replace(/"/g, '""')}"`
    }

    const rows = orders.map((order) =>
      [
        order.id,
        order.learner_name,
        order.learner_email,
        order.course_title,
        order.amount,
        order.payment_method,
        order.paid_at || '',
      ]
        .map((field) => escape(field))
        .join(',')
    )

    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `admin-revenue-transactions-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    setIsExporting(false)
  }

  const refreshAfterPayoutAction = async () => {
    if (!token) return

    const [revenueRes, payoutsRes] = await Promise.all([
      fetch(
        `/api/dashboard/admin/revenue?${new URLSearchParams({
          period,
          ...(period === 'CUSTOM' ? { from: fromDate, to: toDate } : {}),
        }).toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      ),
      fetch(`/api/dashboard/admin/payouts?${new URLSearchParams({ status: payoutStatus }).toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
    ])

    const [revenuePayload, payoutsPayload] = await Promise.all([revenueRes.json(), payoutsRes.json()])
    if (revenueRes.ok && revenuePayload?.success) {
      setData(revenuePayload.data)
    }
    if (payoutsRes.ok && payoutsPayload?.success) {
      setPayouts(payoutsPayload.data?.items || [])
    }
  }

  const processPayout = async (payoutId: number, action: 'MARK_PAID' | 'REJECT') => {
    if (!token) return
    try {
      setProcessingPayoutId(payoutId)
      setPayoutError('')

      const payload: {
        action: 'MARK_PAID' | 'REJECT'
        transaction_ref?: string
        reject_reason?: string
        admin_note?: string
      } = { action }

      if (action === 'MARK_PAID') {
        const transactionRef = window.prompt('Nhap ma giao dich ngan hang (transaction_ref):', '')?.trim() || ''
        if (!transactionRef) {
          throw new Error('Ban can nhap transaction_ref de xac nhan da chuyen tien')
        }
        payload.transaction_ref = transactionRef
      } else {
        const rejectReason = window.prompt('Nhap ly do tu choi payout:', '')?.trim() || ''
        if (!rejectReason) {
          throw new Error('Ban can nhap ly do tu choi payout')
        }
        payload.reject_reason = rejectReason
      }

      const res = await fetch(`/api/dashboard/admin/payouts/${payoutId}/process`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const responsePayload = await res.json()
      if (!res.ok || !responsePayload?.success) {
        throw new Error(responsePayload?.message || 'Khong the xu ly payout')
      }

      await refreshAfterPayoutAction()
    } catch (err) {
      setPayoutError(err instanceof Error ? err.message : 'Khong the xu ly payout')
    } finally {
      setProcessingPayoutId(null)
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Quan ly doanh thu</h3>
        <p className="mt-1 text-sm text-slate-500">Tong hop GMV, phi nen tang, payout va giao dich moi nhat.</p>
      </section>

      <section className="rounded-lg bg-white p-4 shadow">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
          <select
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            value={period}
            onChange={(e) => setPeriod(e.target.value as RevenuePeriod)}
          >
            <option value="7D">7 ngay gan nhat</option>
            <option value="30D">30 ngay gan nhat</option>
            <option value="THIS_MONTH">Thang nay</option>
            <option value="CUSTOM">Tuy chon ngay</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            disabled={period !== 'CUSTOM'}
          />
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            disabled={period !== 'CUSTOM'}
          />

          <button
            type="button"
            className="rounded bg-slate-900 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
            onClick={exportRecentOrdersCsv}
            disabled={isExporting || (data?.recent_orders || []).length === 0}
          >
            {isExporting ? 'Dang xuat CSV...' : 'Xuat CSV giao dich'}
          </button>

          <div className="flex items-center text-xs text-slate-500">Khoang: {selectedRangeLabel || 'Dang tai...'}</div>
        </div>
      </section>

      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

      <section className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">GMV thang nay</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{isLoading ? '...' : currency(summary.gmv_monthly)}</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Doanh thu nen tang</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {isLoading ? '...' : currency(summary.platform_revenue_monthly)}
          </p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Don hang da thanh toan</p>
          <p className="mt-2 text-3xl font-bold text-blue-700">{isLoading ? '...' : summary.paid_orders_monthly}</p>
        </div>
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Payout cho xu ly</p>
          <p className="mt-2 text-2xl font-bold text-amber-700">{isLoading ? '...' : currency(summary.payout_pending)}</p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-lg bg-white p-6 shadow">
          <h4 className="text-base font-semibold text-slate-900">Xu huong doanh thu theo bo loc</h4>
          <div className="mt-4 space-y-3">
            {(data?.revenue_trend || []).map((item) => (
              <div key={item.date} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>{new Date(item.date).toLocaleDateString('vi-VN')}</span>
                  <span>{currency(item.gmv)}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-emerald-500"
                    style={{ width: `${Math.max(4, (item.gmv / maxTrendValue) * 100)}%` }}
                  />
                </div>
              </div>
            ))}

            {!isLoading && (data?.revenue_trend || []).length === 0 ? (
              <p className="text-sm text-slate-500">Chua co du lieu xu huong doanh thu.</p>
            ) : null}
          </div>
        </div>

        <div className="rounded-lg bg-white p-6 shadow">
          <h4 className="text-base font-semibold text-slate-900">Top 5 khoa hoc ban chay (theo bo loc)</h4>
          <div className="mt-4 space-y-3">
            {(data?.top_courses || []).map((course) => (
              <div key={course.course_id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium text-slate-900">{course.course_title}</p>
                <p className="mt-1 text-xs text-slate-600">{course.orders_count} don hang</p>
                <p className="mt-1 text-sm font-semibold text-emerald-700">{currency(course.gmv)}</p>
              </div>
            ))}

            {!isLoading && (data?.top_courses || []).length === 0 ? (
              <p className="text-sm text-slate-500">Chua co khoa hoc nao phat sinh doanh thu thang nay.</p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-lg bg-white shadow">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 md:flex-row md:items-center md:justify-between">
          <h4 className="text-base font-semibold text-slate-900">Xu ly payout giang vien</h4>
          <select
            className="rounded border border-slate-300 px-3 py-2 text-sm"
            value={payoutStatus}
            onChange={(e) => setPayoutStatus(e.target.value as PayoutStatus)}
          >
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="PAID">Paid</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="ALL">All</option>
          </select>
        </div>

        {payoutError ? <p className="px-6 py-3 text-sm text-red-600">{payoutError}</p> : null}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">ID</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Giang vien</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">So tien</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Trang thai</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Requested at</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.map((payout) => (
                <tr key={payout.id}>
                  <td className="px-6 py-3 text-slate-700">{payout.id}</td>
                  <td className="px-6 py-3 text-slate-700">
                    <p className="font-medium text-slate-900">{payout.instructor_name}</p>
                    <p className="text-xs text-slate-500">{payout.instructor_email}</p>
                  </td>
                  <td className="px-6 py-3 text-slate-700">{currency(payout.amount)}</td>
                  <td className="px-6 py-3 text-slate-700">{payout.status}</td>
                  <td className="px-6 py-3 text-slate-700">
                    {payout.requested_at ? new Date(payout.requested_at).toLocaleString('vi-VN') : '-'}
                  </td>
                  <td className="px-6 py-3">
                    {payout.status === 'PENDING' || payout.status === 'PROCESSING' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={processingPayoutId === payout.id}
                          onClick={() => processPayout(payout.id, 'MARK_PAID')}
                        >
                          Mark paid
                        </button>
                        <button
                          type="button"
                          className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                          disabled={processingPayoutId === payout.id}
                          onClick={() => processPayout(payout.id, 'REJECT')}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">Da xu ly</span>
                    )}
                  </td>
                </tr>
              ))}

              {!isPayoutLoading && payouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-6 text-center text-slate-500">
                    Khong co payout request nao theo bo loc.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-lg bg-white shadow">
        <div className="border-b border-slate-200 px-6 py-4">
          <h4 className="text-base font-semibold text-slate-900">Giao dich thanh toan gan nhat</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Order ID</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Hoc vien</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Khoa hoc</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">So tien</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Phuong thuc</th>
                <th className="px-6 py-3 text-left font-semibold text-slate-600">Thoi gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(data?.recent_orders || []).map((order) => (
                <tr key={order.id}>
                  <td className="px-6 py-3 text-slate-700">{order.id}</td>
                  <td className="px-6 py-3 text-slate-700">{order.learner_name}</td>
                  <td className="px-6 py-3 font-medium text-slate-900">{order.course_title}</td>
                  <td className="px-6 py-3 text-slate-700">{currency(order.amount)}</td>
                  <td className="px-6 py-3 text-slate-700">{order.payment_method}</td>
                  <td className="px-6 py-3 text-slate-700">
                    {order.paid_at ? new Date(order.paid_at).toLocaleString('vi-VN') : '-'}
                  </td>
                </tr>
              ))}

              {!isLoading && (data?.recent_orders || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-6 text-center text-slate-500">
                    Chua co giao dich thanh toan nao.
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
