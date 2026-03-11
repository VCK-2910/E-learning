'use client'

import { useAuth, useRequireRole } from '@/hooks/useAuth'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'
import { signOut } from 'next-auth/react'

type AdminLayoutProps = {
  children: ReactNode
}

const menuItems = [
  { label: 'Tong quan he thong', href: '/dashboard/admin' },
  { label: 'Quan ly doanh thu', href: '/dashboard/admin/revenue' },
  { label: 'Quan ly khoa hoc', href: '/dashboard/admin/courses' },
  { label: 'Course Queue', href: '/dashboard/admin/course_queue' },
]

export default function AdminDashboardLayout({ children }: AdminLayoutProps) {
  const pathname = usePathname()
  const { user, isLoading } = useAuth()
  const { hasAccess } = useRequireRole(['ADMIN'])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-emerald-50 to-cyan-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-emerald-300 border-t-emerald-600" />
          <p className="text-lg text-gray-600">Dang tai...</p>
        </div>
      </div>
    )
  }

  if (!hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-red-50 to-pink-100">
        <div className="text-center">
          <h1 className="mb-4 text-3xl font-bold text-red-600">Truy cap bi tu choi</h1>
          <p className="mb-6 text-gray-600">Chi co admin moi co the truy cap trang nay</p>
          <Link href="/" className="inline-block rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700">
            Quay lai trang chu
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200 bg-white lg:block">
          <div className="border-b border-slate-200 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Platform Operations</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          </div>

          <nav className="space-y-2 px-4 py-4">
            {menuItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Dieu hanh he thong</h2>
                <p className="text-sm text-slate-500">Xin chao, {user?.name || 'Admin'}!</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-900">{user?.email}</p>
                  <p className="text-xs text-slate-500">Role: Admin</p>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/auth/login' })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Dang xuat
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
