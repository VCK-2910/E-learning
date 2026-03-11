'use client'

import Link from 'next/link'
import { signOut, useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

type Role = 'LEARNER' | 'INSTRUCTOR' | 'ADMIN'

function roleHome(role?: string) {
  if (role === 'ADMIN') return '/dashboard'
  if (role === 'INSTRUCTOR') return '/dashboard/instructor'
  return '/dashboard/learner'
}

function roleLabel(role?: string) {
  if (role === 'INSTRUCTOR') return 'Giang vien'
  if (role === 'ADMIN') return 'Quan tri vien'
  return 'Hoc vien'
}

type HomeCourse = {
  id: number
  title: string
  description: string
  thumbnail_url: string
  price: number
  instructor_name: string
  total_students: number
  total_reviews: number
}

export default function Home() {
  const { data: session } = useSession()
  const role = ((session?.user as any)?.role || 'LEARNER') as Role
  const isLoggedIn = Boolean(session?.user)
  const [courses, setCourses] = useState<HomeCourse[]>([])
  const [isCoursesLoading, setIsCoursesLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setIsCoursesLoading(true)
        const res = await fetch('/api/courses?limit=8')
        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai danh sach khoa hoc')
        }

        setCourses(payload?.data?.items || [])
      } catch {
        setCourses([])
      } finally {
        setIsCoursesLoading(false)
      }
    }

    fetchCourses()
  }, [])

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-600 px-2 py-1 text-sm font-bold text-white">EL</div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-slate-500">E-learning Platform</p>
              <h1 className="text-xl font-bold text-slate-900">Learn. Build. Earn.</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <span className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:inline-block">
                  {roleLabel(role)}
                </span>
                <Link
                  href={roleHome(role)}
                  className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
                >
                  Vao dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: '/auth/login' })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
                >
                  Dang xuat
                </button>
              </>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                Dang nhap
              </Link>
            )}
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_20%_20%,#cffafe,transparent_40%),radial-gradient(circle_at_80%_0%,#fed7aa,transparent_35%),#f8fafc]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="mb-3 inline-block rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-700">
              MVP Phase 1
            </p>
            <h2 className="text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
              Nen tang hoc truc tuyen cho Hoc vien va Giang vien
            </h2>
            <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
              Dang ky, mua khoa hoc, hoc voi video tracking, lam quiz, quan ly doanh thu va rut tien tren mot he thong thong nhat.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={isLoggedIn ? roleHome(role) : '/auth/login'}
                className="rounded-lg bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-700"
              >
                {isLoggedIn ? 'Di den dashboard' : 'Bat dau ngay'}
              </Link>
              <Link
                href="/profile"
                className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400"
              >
                Cap nhat ho so
              </Link>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Acquisition</p>
              <p className="mt-2 text-3xl font-black text-slate-900">10,000</p>
              <p className="text-sm text-slate-600">Hoc vien kich hoat trong 12 thang</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Supply</p>
              <p className="mt-2 text-3xl font-black text-slate-900">200+</p>
              <p className="text-sm text-slate-600">Khoa hoc tu 100 giang vien xac thuc</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Revenue</p>
              <p className="mt-2 text-3xl font-black text-slate-900">1.2B</p>
              <p className="text-sm text-slate-600">GMV muc tieu (VND)</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Engagement</p>
              <p className="mt-2 text-3xl font-black text-slate-900">25%</p>
              <p className="text-sm text-slate-600">Ty le hoan thanh khoa hoc trung binh</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <h3 className="text-2xl font-bold text-slate-900">Logic nghiep vu theo vai tro</h3>
        <p className="mt-2 text-sm text-slate-600">Moi vai tro co dashboard rieng va luong su dung rieng.</p>

        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-700">Learner</p>
            <h4 className="mt-2 text-lg font-bold">Hoc tap va theo doi tien do</h4>
            <p className="mt-2 text-sm text-slate-600">Mua khoa hoc, xem video, cap nhat progress, lam quiz va danh gia.</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-cyan-700 hover:underline" href="/dashboard/learner">
              Mo learner dashboard
            </Link>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Instructor</p>
            <h4 className="mt-2 text-lg font-bold">Quan ly noi dung va doanh thu</h4>
            <p className="mt-2 text-sm text-slate-600">Tao khoa hoc, theo doi hoc vien, xem doanh thu va gui lenh rut tien.</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-amber-700 hover:underline" href="/dashboard/instructor">
              Mo instructor dashboard
            </Link>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Admin</p>
            <h4 className="mt-2 text-lg font-bold">Kiem duyet va van hanh he thong</h4>
            <p className="mt-2 text-sm text-slate-600">Duyet khoa hoc, xu ly payout requests, quan ly categories va users.</p>
            <Link className="mt-4 inline-block text-sm font-semibold text-emerald-700 hover:underline" href="/dashboard">
              Mo admin dashboard
            </Link>
          </article>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <h3 className="text-2xl font-bold text-slate-900">MVP Features</h3>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              'Auth + Profile',
              'Course Builder + Video Upload',
              'Checkout (VNPAY/MoMo)',
              'Wallet + Payout Request',
            ].map((item) => (
              <div key={item} className="rounded-xl bg-slate-50 p-4 text-sm font-semibold text-slate-700">
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-bold text-slate-900">Khoa hoc noi bat</h3>
          <Link href={isLoggedIn ? '/dashboard/learner' : '/auth/login'} className="text-sm font-semibold text-cyan-700 hover:underline">
            Xem tat ca
          </Link>
        </div>

        {isCoursesLoading ? (
          <p className="mt-6 text-sm text-slate-500">Dang tai danh sach khoa hoc...</p>
        ) : courses.length === 0 ? (
          <p className="mt-6 text-sm text-slate-500">Chua co khoa hoc nao duoc xuat ban.</p>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {courses.map((course) => (
              <article key={course.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <img
                  src={course.thumbnail_url || 'https://placehold.co/600x340/e2e8f0/475569?text=Course'}
                  alt={course.title}
                  className="h-40 w-full object-cover"
                />
                <div className="p-4">
                  <h4 className="line-clamp-2 text-base font-bold text-slate-900">{course.title}</h4>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{course.description || 'Khoa hoc dang cap nhat mo ta.'}</p>
                  <p className="mt-2 text-xs text-slate-500">Giang vien: {course.instructor_name}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {course.total_students} hoc vien • {course.total_reviews} danh gia
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-cyan-700">{Number(course.price || 0).toLocaleString('vi-VN')} VND</p>
                    <Link href={isLoggedIn ? '/dashboard/learner' : '/auth/login'} className="text-sm font-semibold text-slate-700 hover:underline">
                      Xem chi tiet
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-8 text-sm text-slate-500 sm:px-8 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} E-learning Platform. MVP Microservices.</p>
        <p className="text-xs">Next.js + NestJS + MySQL + Redis + RabbitMQ</p>
      </footer>
    </main>
  )
}
