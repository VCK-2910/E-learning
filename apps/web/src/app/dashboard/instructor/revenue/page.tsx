'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useMemo, useState } from 'react'

type RevenueResponse = {
  summary: {
    monthly_revenue: number
    available_balance: number
    total_earned: number
    total_withdrawn: number
    pending_payouts: number
  }
  transactions: Array<{
    id: string
    type: 'ORDER' | 'PAYOUT'
    label: string
    amount: number
    sign: '+' | '-'
    date: string
    status?: string
    learner_name?: string
    course_title?: string
  }>
}

const currency = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

export default function InstructorRevenuePage() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined
  const [data, setData] = useState<RevenueResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return

    const fetchRevenue = async () => {
      try {
        setIsLoading(true)
        setError('')

        const res = await fetch('/api/dashboard/instructor/revenue', {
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
  }, [token])

  const summary = useMemo(
    () =>
      data?.summary || {
        monthly_revenue: 0,
        available_balance: 0,
        total_earned: 0,
        total_withdrawn: 0,
        pending_payouts: 0,
      },
    [data]
  )

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <h3 className="text-lg font-semibold text-slate-900">Doanh thu</h3>
        <p className="mt-1 text-sm text-slate-500">Tong hop doanh thu, so du kha dung va lich su giao dich.</p>
      </section>

      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Doanh thu thang nay</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {isLoading ? '...' : currency.format(summary.monthly_revenue)}
          </p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow">
          <p className="text-sm text-slate-500">So du kha dung</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {isLoading ? '...' : currency.format(summary.available_balance)}
          </p>
        </div>
        <div className="rounded-lg bg-white p-5 shadow">
          <p className="text-sm text-slate-500">Yeu cau rut tien</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {isLoading ? '...' : `${summary.pending_payouts} cho xu ly`}
          </p>
        </div>
      </section>

      <section className="rounded-lg bg-white shadow">
        <div className="border-b border-slate-200 px-6 py-4">
          <h4 className="text-base font-semibold text-slate-900">Giao dich gan day</h4>
        </div>
        <div className="divide-y divide-slate-100">
          {(data?.transactions || []).length === 0 ? (
            <div className="px-6 py-4 text-sm text-slate-500">Chua co giao dich nao.</div>
          ) : (
            data?.transactions.map((item) => (
              <div key={item.id} className="px-6 py-4 text-sm text-slate-700">
                <p>
                  {item.label} - {item.sign}
                  {currency.format(item.amount)}
                </p>
                <p className="mt-1 text-xs text-slate-500">{new Date(item.date).toLocaleString('vi-VN')}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
