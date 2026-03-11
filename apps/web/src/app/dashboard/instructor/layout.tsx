'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ReactNode } from 'react'
import { signOut } from 'next-auth/react'
import { useAuth, useRequireRole } from '@/hooks/useAuth'

type InstructorLayoutProps = {
  children: ReactNode
}

const menuItems = [
  { label: 'Tong quan', href: '/dashboard/instructor' },
  { label: 'Quan ly khoa hoc', href: '/dashboard/instructor/courses' },
  { label: 'Doanh thu', href: '/dashboard/instructor/revenue' },
]

export default function InstructorDashboardLayout({ children }: InstructorLayoutProps) {
  const pathname = usePathname()
  const { user, isLoading } = useAuth()
  const { hasAccess } = useRequireRole(['INSTRUCTOR', 'ADMIN'])

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 to-pink-100">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-purple-300 border-t-purple-600" />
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
          <p className="mb-6 text-gray-600">Chi co giang vien moi co the truy cap trang nay</p>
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
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Instructor Workspace</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">Dashboard</h1>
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
                      ? 'bg-purple-100 text-purple-700'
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
                <h2 className="text-xl font-bold text-slate-900">Dashboard Giang vien</h2>
                <p className="text-sm text-slate-500">Xin chao, {user?.name || 'Giang vien'}!</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-900">{user?.email}</p>
                  <p className="text-xs text-slate-500">Role: Giang vien</p>
                </div>
                <Link
                  href="/profile"
                  className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/auth/login' })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Dang xuat
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 lg:hidden">
              {menuItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  )
}
