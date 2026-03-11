import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export const middleware = withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

    // Protected routes for learners only
    if (pathname.startsWith('/dashboard/learner')) {
      if (token?.role !== 'LEARNER' && token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/auth/unauthorized', req.url))
      }
    }

    // Protected routes for instructors only
    if (pathname.startsWith('/dashboard/instructor')) {
      if (token?.role !== 'INSTRUCTOR' && token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/auth/unauthorized', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: '/auth/login',
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*'],
}
