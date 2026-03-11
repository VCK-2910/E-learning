import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import * as jwt from 'jsonwebtoken'
import { Role } from '@prisma/client'

type JwtUser = {
  id: string
  email: string
  role: 'LEARNER' | 'INSTRUCTOR' | 'ADMIN'
}

const ROLE_PRIORITY: Record<JwtUser['role'], number> = {
  LEARNER: 1,
  INSTRUCTOR: 2,
  ADMIN: 3,
}

type CreateInstructorCourseInput = {
  title: string
  description: string
  price: number
  thumbnail_url: string
}

type UpdateInstructorCourseInput = {
  title?: string
  description?: string
  price?: number
  thumbnail_url?: string
}

type InstructorCourseRow = {
  id: number
  title: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
  price: number
  total_students: number
  total_reviews: number
  total_lessons: number
  chapters_count: number
}

type InstructorCourseDetailRow = {
  id: number
  title: string
  description: string
  thumbnail_url: string | null
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
  price: number
  total_students: number
  total_reviews: number
  total_lessons: number
  chapters_count: number
  updated_at: Date
}

type AdminCourseStatusStatsRow = {
  total_courses: number
  pending_courses: number
  published_courses: number
  rejected_courses: number
  total_students: number
}

type AdminPendingCourseRow = {
  id: number
  title: string
  status: 'PENDING_REVIEW' | 'DRAFT' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
  instructor_name: string | null
  updated_at: Date
}

type AdminCourseStatus = 'ALL' | 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'

type AdminCourseRow = {
  id: number
  title: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
  instructor_name: string | null
  updated_at: Date
  reject_reason: string | null
}

type AdminCourseQueueRow = {
  course_id: number
  title: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
  instructor_name: string | null
  updated_at: Date
}

type AdminRevenueSummaryRow = {
  gmv_monthly: number | null
  platform_revenue_monthly: number | null
  paid_orders_monthly: number | null
  payout_pending: number | null
}

type AdminRevenueTrendRow = {
  date: Date
  gmv: number | null
}

type AdminTopCourseRow = {
  course_id: number
  course_title: string
  orders_count: number | null
  gmv: number | null
}

type AdminRecentOrderRow = {
  id: string
  learner_name: string | null
  learner_email: string
  course_title: string
  amount: number
  payment_method: string
  paid_at: Date | null
}

type AdminRevenuePeriod = '7D' | '30D' | 'THIS_MONTH' | 'CUSTOM'

type GetAdminRevenueInput = {
  period?: AdminRevenuePeriod
  from?: string
  to?: string
}

type AdminPayoutStatus = 'ALL' | 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED' | 'CANCELLED'

type AdminPayoutRow = {
  id: number
  instructor_id: string
  instructor_name: string | null
  instructor_email: string | null
  amount: number
  status: 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED' | 'CANCELLED'
  requested_at: Date
  processed_at: Date | null
  transaction_ref: string | null
  reject_reason: string | null
  admin_note: string | null
}

type ProcessAdminPayoutInput = {
  action?: 'MARK_PAID' | 'REJECT'
  transaction_ref?: string
  proof_url?: string
  admin_note?: string
  reject_reason?: string
}

type PublicCourseRow = {
  id: number
  title: string
  description: string | null
  thumbnail_url: string | null
  price: number
  instructor_name: string | null
  total_students: number | null
  total_reviews: number | null
  updated_at: Date
}

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getPublicCourses(limit = 8) {
    const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(24, Math.floor(limit))) : 8

    const rows = await this.prisma.$queryRaw<PublicCourseRow[]>`
      SELECT
        c.id,
        c.title,
        c.description,
        c.thumbnail_url,
        c.price,
        c.instructor_name,
        c.total_students,
        c.total_reviews,
        c.updated_at
      FROM course_service_db.courses c
      WHERE c.status = 'PUBLISHED'
      ORDER BY c.updated_at DESC
      LIMIT ${safeLimit}
    `

    return {
      items: rows.map((row) => ({
        id: Number(row.id),
        title: row.title,
        description: row.description || '',
        thumbnail_url: row.thumbnail_url || '',
        price: Number(row.price || 0),
        instructor_name: row.instructor_name || 'N/A',
        total_students: Number(row.total_students || 0),
        total_reviews: Number(row.total_reviews || 0),
        updated_at: row.updated_at?.toISOString?.() || null,
      })),
    }
  }

  private async syncCourseReviewQueue() {
    // Backfill queue entries for courses already marked as pending review.
    await this.prisma.$executeRaw`
      INSERT INTO course_service_db.course_review_queue (course_id, queue_status, submitted_at)
      SELECT c.id, 'PENDING', COALESCE(c.updated_at, CURRENT_TIMESTAMP)
      FROM course_service_db.courses c
      LEFT JOIN course_service_db.course_review_queue q ON q.course_id = c.id
      WHERE c.status = 'PENDING_REVIEW' AND q.course_id IS NULL
    `
  }

  private slugify(input: string) {
    return input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
  }

  private verifyToken(token: string): JwtUser {
    try {
      return jwt.verify(
        token,
        process.env.JWT_SECRET || 'your-secret-key-change-in-production'
      ) as JwtUser
    } catch {
      throw new UnauthorizedException('Invalid or expired token')
    }
  }

  private assertRole(user: JwtUser, allowedRoles: JwtUser['role'][]) {
    const userPriority = ROLE_PRIORITY[user.role]
    const hasAccess = allowedRoles.some((requiredRole) => userPriority >= ROLE_PRIORITY[requiredRole])
    if (!hasAccess) {
      throw new ForbiddenException('Insufficient permission')
    }
  }

  private async getUserOrThrow(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      throw new UnauthorizedException('User not found')
    }
    return user
  }

  private resolveRevenueRange(input?: GetAdminRevenueInput) {
    const period = (input?.period || '30D').toUpperCase() as AdminRevenuePeriod
    const now = new Date()
    let start = new Date(now)
    let end = new Date(now)

    if (period === '7D') {
      start.setDate(now.getDate() - 6)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return { period, start, end }
    }

    if (period === '30D') {
      start.setDate(now.getDate() - 29)
      start.setHours(0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return { period, start, end }
    }

    if (period === 'THIS_MONTH') {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0)
      end.setHours(23, 59, 59, 999)
      return { period, start, end }
    }

    if (period === 'CUSTOM') {
      if (!input?.from || !input?.to) {
        throw new BadRequestException('Custom range requires from and to dates')
      }

      const customStart = new Date(input.from)
      const customEnd = new Date(input.to)
      if (Number.isNaN(customStart.getTime()) || Number.isNaN(customEnd.getTime())) {
        throw new BadRequestException('Invalid custom date range')
      }
      if (customStart > customEnd) {
        throw new BadRequestException('From date must be before to date')
      }

      customStart.setHours(0, 0, 0, 0)
      customEnd.setHours(23, 59, 59, 999)
      return { period, start: customStart, end: customEnd }
    }

    throw new BadRequestException('Invalid revenue period filter')
  }

  async getInstructorOverview(token: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    const overviewRows = await this.prisma.$queryRaw<
      {
        courses: number
        students: number
        total_reviews: number
        avg_rating: number | null
        pending_review: number
      }[]
    >`
      SELECT
        COUNT(*) AS courses,
        COALESCE(SUM(c.total_students), 0) AS students,
        COALESCE(SUM(c.total_reviews), 0) AS total_reviews,
        AVG(NULLIF(c.avg_rating, 0)) AS avg_rating,
        SUM(CASE WHEN c.status = 'PENDING_REVIEW' THEN 1 ELSE 0 END) AS pending_review
      FROM course_service_db.courses c
      WHERE c.instructor_id = ${user.id}
    `

    const stats = overviewRows[0] || {
      courses: 0,
      students: 0,
      total_reviews: 0,
      avg_rating: 0,
      pending_review: 0,
    }

    return {
      stats: {
        courses: Number(stats.courses || 0),
        students: Number(stats.students || 0),
        total_reviews: Number(stats.total_reviews || 0),
        avg_rating: Number(stats.avg_rating || 0),
        pending_review: Number(stats.pending_review || 0),
      },
      recent_activity: [],
    }
  }

  async getInstructorCourses(token: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    const rows = await this.prisma.$queryRaw<InstructorCourseRow[]>`
      SELECT
        c.id,
        c.title,
        c.status,
        c.price,
        c.total_students,
        c.total_reviews,
        c.total_lessons,
        (SELECT COUNT(*) FROM course_service_db.chapters ch WHERE ch.course_id = c.id) AS chapters_count
      FROM course_service_db.courses c
      WHERE c.instructor_id = ${user.id}
      ORDER BY c.updated_at DESC
    `

    return {
      items: rows.map((row) => ({
        id: Number(row.id),
        title: row.title,
        status: row.status,
        price: Number(row.price || 0),
        students: Number(row.total_students || 0),
        chapters: Number(row.chapters_count || 0),
        lessons: Number(row.total_lessons || 0),
        reviews: Number(row.total_reviews || 0),
      })),
    }
  }

  async getInstructorCourseById(token: string, courseId: number) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(courseId) || courseId <= 0) {
      throw new BadRequestException('Invalid course id')
    }

    const rows = await this.prisma.$queryRaw<InstructorCourseDetailRow[]>`
      SELECT
        c.id,
        c.title,
        c.description,
        c.thumbnail_url,
        c.status,
        c.price,
        c.total_students,
        c.total_reviews,
        c.total_lessons,
        c.updated_at,
        (SELECT COUNT(*) FROM course_service_db.chapters ch WHERE ch.course_id = c.id) AS chapters_count
      FROM course_service_db.courses c
      WHERE c.id = ${courseId} AND c.instructor_id = ${user.id}
      LIMIT 1
    `

    const row = rows[0]
    if (!row) {
      throw new BadRequestException('Course not found')
    }

    return {
      id: Number(row.id),
      title: row.title,
      description: row.description,
      thumbnail_url: row.thumbnail_url || '',
      status: row.status,
      price: Number(row.price || 0),
      students: Number(row.total_students || 0),
      chapters: Number(row.chapters_count || 0),
      lessons: Number(row.total_lessons || 0),
      reviews: Number(row.total_reviews || 0),
      updated_at: row.updated_at?.toISOString?.() || new Date().toISOString(),
    }
  }

  async createInstructorCourse(token: string, payload: CreateInstructorCourseInput) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    const profile = await this.getUserOrThrow(user.id)

    const title = payload.title?.trim()
    const description = payload.description?.trim()
    const thumbnailUrl = payload.thumbnail_url?.trim()

    if (!title || !description || !thumbnailUrl) {
      throw new BadRequestException('Missing required course fields')
    }

    if (!Number.isFinite(payload.price) || payload.price < 0) {
      throw new BadRequestException('Invalid course price')
    }

    const categoryRows = await this.prisma.$queryRaw<{ id: number }[]>`
      SELECT id
      FROM course_service_db.categories
      WHERE is_active = TRUE
      ORDER BY display_order ASC, id ASC
      LIMIT 1
    `

    const defaultCategoryId = categoryRows[0]?.id
    if (!defaultCategoryId) {
      throw new BadRequestException('No active category found')
    }

    const baseSlug = this.slugify(title) || `course-${Date.now()}`
    let finalSlug = baseSlug
    let suffix = 1

    while (true) {
      const existing = await this.prisma.$queryRaw<{ id: number }[]>`
        SELECT id FROM course_service_db.courses WHERE slug = ${finalSlug} LIMIT 1
      `
      if (existing.length === 0) break
      finalSlug = `${baseSlug}-${suffix}`
      suffix += 1
    }

    const created = await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        INSERT INTO course_service_db.courses
        (
          instructor_id,
          instructor_name,
          instructor_avatar,
          category_id,
          title,
          slug,
          description,
          thumbnail_url,
          price,
          status
        )
        VALUES
        (
          ${user.id},
          ${profile.fullName},
          ${profile.avatarUrl || null},
          ${defaultCategoryId},
          ${title},
          ${finalSlug},
          ${description},
          ${thumbnailUrl},
          ${payload.price},
          'DRAFT'
        )
      `

      const idRows = await tx.$queryRaw<{ id: number }[]>`SELECT LAST_INSERT_ID() AS id`
      const newId = idRows[0]?.id

      if (!newId) {
        throw new BadRequestException('Create course failed')
      }

      const courseRows = await tx.$queryRaw<
        {
          id: number
          title: string
          description: string
          thumbnail_url: string | null
          price: number
          status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
          created_at: Date
        }[]
      >`
        SELECT id, title, description, thumbnail_url, price, status, created_at
        FROM course_service_db.courses
        WHERE id = ${newId}
        LIMIT 1
      `

      return courseRows[0]
    })

    if (!created) {
      throw new BadRequestException('Create course failed')
    }

    return {
      id: Number(created.id),
      title: created.title,
      description: created.description,
      price: Number(created.price || 0),
      thumbnail_url: created.thumbnail_url || thumbnailUrl,
      status: created.status,
      students: 0,
      chapters: 0,
      lessons: 0,
      reviews: 0,
      created_at: created.created_at?.toISOString?.() || new Date().toISOString(),
    }
  }

  async updateInstructorCourse(token: string, courseId: number, payload: UpdateInstructorCourseInput) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(courseId) || courseId <= 0) {
      throw new BadRequestException('Invalid course id')
    }

    const currentRows = await this.prisma.$queryRaw<InstructorCourseDetailRow[]>`
      SELECT
        c.id,
        c.title,
        c.description,
        c.thumbnail_url,
        c.status,
        c.price,
        c.total_students,
        c.total_reviews,
        c.total_lessons,
        c.updated_at,
        (SELECT COUNT(*) FROM course_service_db.chapters ch WHERE ch.course_id = c.id) AS chapters_count
      FROM course_service_db.courses c
      WHERE c.id = ${courseId} AND c.instructor_id = ${user.id}
      LIMIT 1
    `

    const current = currentRows[0]
    if (!current) {
      throw new BadRequestException('Course not found')
    }

    const nextTitle = (payload.title ?? current.title).trim()
    const nextDescription = (payload.description ?? current.description).trim()
    const nextThumbnailUrl = (payload.thumbnail_url ?? current.thumbnail_url ?? '').trim()
    const nextPrice = payload.price ?? Number(current.price || 0)

    if (!nextTitle || !nextDescription || !nextThumbnailUrl) {
      throw new BadRequestException('Missing required course fields')
    }

    if (!Number.isFinite(nextPrice) || nextPrice < 0) {
      throw new BadRequestException('Invalid course price')
    }

    await this.prisma.$executeRaw`
      UPDATE course_service_db.courses
      SET
        title = ${nextTitle},
        description = ${nextDescription},
        thumbnail_url = ${nextThumbnailUrl},
        price = ${nextPrice},
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${courseId} AND instructor_id = ${user.id}
      LIMIT 1
    `

    return this.getInstructorCourseById(token, courseId)
  }

  async deleteInstructorCourse(token: string, courseId: number) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(courseId) || courseId <= 0) {
      throw new BadRequestException('Invalid course id')
    }

    const exists = await this.prisma.$queryRaw<{ id: number }[]>`
      SELECT id
      FROM course_service_db.courses
      WHERE id = ${courseId} AND instructor_id = ${user.id}
      LIMIT 1
    `

    if (exists.length === 0) {
      throw new BadRequestException('Course not found')
    }

    await this.prisma.$executeRaw`
      UPDATE course_service_db.courses
      SET status = 'ARCHIVED', updated_at = CURRENT_TIMESTAMP
      WHERE id = ${courseId} AND instructor_id = ${user.id}
      LIMIT 1
    `

    return { id: courseId }
  }

  async getInstructorRevenue(token: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['INSTRUCTOR', 'ADMIN'])
    await this.getUserOrThrow(user.id)

    return {
      summary: {
        monthly_revenue: 0,
        available_balance: 0,
        total_earned: 0,
        total_withdrawn: 0,
        pending_payouts: 0,
      },
      transactions: [],
    }
  }

  async getLearnerOverview(token: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['LEARNER'])
    await this.getUserOrThrow(user.id)

    return {
      stats: {
        enrolled_courses: 0,
        completed_lessons: 0,
        avg_progress_pct: 0,
      },
      courses: [],
    }
  }

  async getAdminOverview(token: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)
    await this.syncCourseReviewQueue()

    const [totalUsers, totalLearners, totalInstructors, courseStatsRows, pendingRows, recentUsers] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.LEARNER } }),
      this.prisma.user.count({ where: { role: Role.INSTRUCTOR } }),
      this.prisma.$queryRaw<AdminCourseStatusStatsRow[]>`
        SELECT
          COUNT(*) AS total_courses,
          SUM(CASE WHEN status = 'PENDING_REVIEW' THEN 1 ELSE 0 END) AS pending_courses,
          SUM(CASE WHEN status = 'PUBLISHED' THEN 1 ELSE 0 END) AS published_courses,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected_courses,
          COALESCE(SUM(total_students), 0) AS total_students
        FROM course_service_db.courses
      `,
      this.prisma.$queryRaw<AdminPendingCourseRow[]>`
        SELECT
          c.id,
          c.title,
          c.status,
          c.instructor_name,
          q.submitted_at AS updated_at
        FROM course_service_db.course_review_queue q
        INNER JOIN course_service_db.courses c ON c.id = q.course_id
        WHERE q.queue_status = 'PENDING'
        ORDER BY q.submitted_at DESC
        LIMIT 10
      `,
      this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          fullName: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      }),
    ])

    const courseStats = courseStatsRows[0] || {
      total_courses: 0,
      pending_courses: 0,
      published_courses: 0,
      rejected_courses: 0,
      total_students: 0,
    }

    return {
      stats: {
        total_users: Number(totalUsers || 0),
        total_learners: Number(totalLearners || 0),
        total_instructors: Number(totalInstructors || 0),
        total_courses: Number(courseStats.total_courses || 0),
        pending_courses: Number(courseStats.pending_courses || 0),
        published_courses: Number(courseStats.published_courses || 0),
        rejected_courses: Number(courseStats.rejected_courses || 0),
        total_students: Number(courseStats.total_students || 0),
      },
      pending_courses: pendingRows.map((row) => ({
        id: Number(row.id),
        title: row.title,
        status: row.status,
        instructor_name: row.instructor_name || 'N/A',
        updated_at: row.updated_at?.toISOString?.() || new Date().toISOString(),
      })),
      recent_users: recentUsers.map((u) => ({
        id: u.id,
        full_name: u.fullName,
        email: u.email,
        role: u.role,
        status: u.status,
        created_at: u.createdAt.toISOString(),
      })),
    }
  }

  async getAdminRevenue(token: string, input?: GetAdminRevenueInput) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)
    const range = this.resolveRevenueRange(input)

    try {
      const [summaryRows, trendRows, topCourseRows, recentOrderRows] = await Promise.all([
        this.prisma.$queryRaw<AdminRevenueSummaryRow[]>`
          SELECT
            COALESCE(SUM(CASE WHEN o.status = 'PAID' AND o.paid_at BETWEEN ${range.start} AND ${range.end} THEN o.amount ELSE 0 END), 0) AS gmv_monthly,
            COALESCE(SUM(CASE WHEN o.status = 'PAID' AND o.paid_at BETWEEN ${range.start} AND ${range.end} THEN o.platform_fee ELSE 0 END), 0) AS platform_revenue_monthly,
            COALESCE(SUM(CASE WHEN o.status = 'PAID' AND o.paid_at BETWEEN ${range.start} AND ${range.end} THEN 1 ELSE 0 END), 0) AS paid_orders_monthly,
            COALESCE((
              SELECT SUM(p.amount)
              FROM payment_service_db.payout_requests p
              WHERE p.status IN ('PENDING', 'PROCESSING')
            ), 0) AS payout_pending
          FROM payment_service_db.orders o
        `,
        this.prisma.$queryRaw<AdminRevenueTrendRow[]>`
          SELECT
            DATE(o.paid_at) AS date,
            COALESCE(SUM(o.amount), 0) AS gmv
          FROM payment_service_db.orders o
          WHERE o.status = 'PAID'
            AND o.paid_at BETWEEN ${range.start} AND ${range.end}
          GROUP BY DATE(o.paid_at)
          ORDER BY DATE(o.paid_at) ASC
        `,
        this.prisma.$queryRaw<AdminTopCourseRow[]>`
          SELECT
            o.course_id,
            MAX(o.course_title) AS course_title,
            COUNT(*) AS orders_count,
            COALESCE(SUM(o.amount), 0) AS gmv
          FROM payment_service_db.orders o
          WHERE o.status = 'PAID'
            AND o.paid_at BETWEEN ${range.start} AND ${range.end}
          GROUP BY o.course_id
          ORDER BY gmv DESC
          LIMIT 5
        `,
        this.prisma.$queryRaw<AdminRecentOrderRow[]>`
          SELECT
            o.id,
            o.learner_name,
            o.learner_email,
            o.course_title,
            o.amount,
            o.payment_method,
            o.paid_at
          FROM payment_service_db.orders o
          WHERE o.status = 'PAID'
            AND o.paid_at BETWEEN ${range.start} AND ${range.end}
          ORDER BY o.paid_at DESC
          LIMIT 10
        `,
      ])

      const summary = summaryRows[0] || {
        gmv_monthly: 0,
        platform_revenue_monthly: 0,
        paid_orders_monthly: 0,
        payout_pending: 0,
      }

      return {
        summary: {
          gmv_monthly: Number(summary.gmv_monthly || 0),
          platform_revenue_monthly: Number(summary.platform_revenue_monthly || 0),
          paid_orders_monthly: Number(summary.paid_orders_monthly || 0),
          payout_pending: Number(summary.payout_pending || 0),
        },
        revenue_trend: trendRows.map((row) => ({
          date: row.date?.toISOString?.().slice(0, 10) || '',
          gmv: Number(row.gmv || 0),
        })),
        top_courses: topCourseRows.map((row) => ({
          course_id: Number(row.course_id),
          course_title: row.course_title,
          orders_count: Number(row.orders_count || 0),
          gmv: Number(row.gmv || 0),
        })),
        recent_orders: recentOrderRows.map((row) => ({
          id: row.id,
          learner_name: row.learner_name || row.learner_email,
          learner_email: row.learner_email,
          course_title: row.course_title,
          amount: Number(row.amount || 0),
          payment_method: row.payment_method,
          paid_at: row.paid_at?.toISOString?.() || null,
        })),
        filter: {
          period: range.period,
          from: range.start.toISOString(),
          to: range.end.toISOString(),
        },
      }
    } catch {
      return {
        summary: {
          gmv_monthly: 0,
          platform_revenue_monthly: 0,
          paid_orders_monthly: 0,
          payout_pending: 0,
        },
        revenue_trend: [],
        top_courses: [],
        recent_orders: [],
        filter: {
          period: range.period,
          from: range.start.toISOString(),
          to: range.end.toISOString(),
        },
      }
    }
  }

  async getAdminPayoutRequests(token: string, status: AdminPayoutStatus = 'PENDING') {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)

    const allowedStatuses: AdminPayoutStatus[] = ['ALL', 'PENDING', 'PROCESSING', 'PAID', 'REJECTED', 'CANCELLED']
    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid payout status filter')
    }

    const rows = await this.prisma.$queryRaw<AdminPayoutRow[]>`
      SELECT
        p.id,
        p.instructor_id,
        p.instructor_name,
        p.instructor_email,
        p.amount,
        p.status,
        p.requested_at,
        p.processed_at,
        p.transaction_ref,
        p.reject_reason,
        p.admin_note
      FROM payment_service_db.payout_requests p
      WHERE (${status} = 'ALL' OR p.status = ${status})
      ORDER BY p.requested_at DESC
      LIMIT 50
    `

    return {
      items: rows.map((row) => ({
        id: Number(row.id),
        instructor_id: row.instructor_id,
        instructor_name: row.instructor_name || 'N/A',
        instructor_email: row.instructor_email || '',
        amount: Number(row.amount || 0),
        status: row.status,
        requested_at: row.requested_at?.toISOString?.() || null,
        processed_at: row.processed_at?.toISOString?.() || null,
        transaction_ref: row.transaction_ref || '',
        reject_reason: row.reject_reason || '',
        admin_note: row.admin_note || '',
      })),
    }
  }

  async processAdminPayout(token: string, payoutId: number, input: ProcessAdminPayoutInput) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(payoutId) || payoutId <= 0) {
      throw new BadRequestException('Invalid payout id')
    }

    const action = input.action
    if (!action || !['MARK_PAID', 'REJECT'].includes(action)) {
      throw new BadRequestException('Invalid payout action')
    }

    const rows = await this.prisma.$queryRaw<{ id: number; status: string }[]>`
      SELECT id, status
      FROM payment_service_db.payout_requests
      WHERE id = ${payoutId}
      LIMIT 1
    `

    const payout = rows[0]
    if (!payout) {
      throw new BadRequestException('Payout request not found')
    }

    if (!['PENDING', 'PROCESSING'].includes(payout.status)) {
      throw new BadRequestException('Only pending or processing payouts can be handled')
    }

    if (action === 'REJECT') {
      const rejectReason = (input.reject_reason || '').trim()
      if (!rejectReason) {
        throw new BadRequestException('Reject reason is required')
      }

      await this.prisma.$executeRaw`
        UPDATE payment_service_db.payout_requests
        SET
          status = 'REJECTED',
          reject_reason = ${rejectReason},
          admin_note = ${input.admin_note || null},
          processed_by = ${user.id},
          processed_at = CURRENT_TIMESTAMP,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${payoutId}
        LIMIT 1
      `

      return { id: payoutId, status: 'REJECTED', reject_reason: rejectReason }
    }

    const transactionRef = (input.transaction_ref || '').trim()
    if (!transactionRef) {
      throw new BadRequestException('Transaction reference is required to mark payout paid')
    }

    await this.prisma.$executeRaw`
      UPDATE payment_service_db.payout_requests
      SET
        status = 'PAID',
        transaction_ref = ${transactionRef},
        proof_url = ${input.proof_url || null},
        admin_note = ${input.admin_note || null},
        processed_by = ${user.id},
        processed_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ${payoutId}
      LIMIT 1
    `

    return { id: payoutId, status: 'PAID', transaction_ref: transactionRef }
  }

  async getAdminCourses(token: string, status: AdminCourseStatus = 'ALL') {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)
    await this.syncCourseReviewQueue()

    const allowedStatuses: AdminCourseStatus[] = ['ALL', 'DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED', 'ARCHIVED']
    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('Invalid course status filter')
    }

    const statsRows = await this.prisma.$queryRaw<AdminCourseStatusStatsRow[]>`
      SELECT
        COUNT(*) AS total_courses,
        SUM(CASE WHEN status = 'PENDING_REVIEW' THEN 1 ELSE 0 END) AS pending_courses,
        SUM(CASE WHEN status = 'PUBLISHED' THEN 1 ELSE 0 END) AS published_courses,
        SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected_courses,
        COALESCE(SUM(total_students), 0) AS total_students
      FROM course_service_db.courses
    `

    let rows: AdminCourseRow[] = []

    if (status === 'PENDING_REVIEW') {
      const pendingRows = await this.prisma.$queryRaw<AdminCourseQueueRow[]>`
        SELECT
          c.id AS course_id,
          c.title,
          c.status,
          c.instructor_name,
          q.submitted_at AS updated_at
        FROM course_service_db.course_review_queue q
        INNER JOIN course_service_db.courses c ON c.id = q.course_id
        WHERE q.queue_status = 'PENDING'
        ORDER BY q.submitted_at DESC
        LIMIT 100
      `

      rows = pendingRows.map((row) => ({
        id: Number(row.course_id),
        title: row.title,
        status: row.status,
        instructor_name: row.instructor_name,
        updated_at: row.updated_at,
        reject_reason: null,
      }))
    } else {
      rows = await this.prisma.$queryRaw<AdminCourseRow[]>`
        SELECT
          c.id,
          c.title,
          c.status,
          c.instructor_name,
          c.updated_at,
          c.reject_reason
        FROM course_service_db.courses c
        WHERE (${status} = 'ALL' OR c.status = ${status})
        ORDER BY c.updated_at DESC
        LIMIT 100
      `
    }

    const stats = statsRows[0] || {
      total_courses: 0,
      pending_courses: 0,
      published_courses: 0,
      rejected_courses: 0,
      total_students: 0,
    }

    return {
      stats: {
        total_courses: Number(stats.total_courses || 0),
        pending_courses: Number(stats.pending_courses || 0),
        published_courses: Number(stats.published_courses || 0),
        rejected_courses: Number(stats.rejected_courses || 0),
      },
      items: rows.map((row) => ({
        id: Number(row.id),
        title: row.title,
        status: row.status,
        instructor_name: row.instructor_name || 'N/A',
        updated_at: row.updated_at?.toISOString?.() || new Date().toISOString(),
        reject_reason: row.reject_reason || '',
      })),
    }
  }

  async approveCourseByAdmin(token: string, courseId: number) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(courseId) || courseId <= 0) {
      throw new BadRequestException('Invalid course id')
    }

    const rows = await this.prisma.$queryRaw<{ id: number; status: string }[]>`
      SELECT id, status
      FROM course_service_db.courses
      WHERE id = ${courseId}
      LIMIT 1
    `

    const course = rows[0]
    if (!course) {
      throw new BadRequestException('Course not found')
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        UPDATE course_service_db.courses
        SET
          status = 'PUBLISHED',
          reject_reason = NULL,
          published_at = COALESCE(published_at, CURRENT_TIMESTAMP),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${courseId}
        LIMIT 1
      `

      await tx.$executeRaw`
        INSERT INTO course_service_db.course_review_queue
          (course_id, queue_status, submitted_at, processed_at, processed_by, reject_reason)
        VALUES
          (${courseId}, 'APPROVED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, ${user.id}, NULL)
        ON DUPLICATE KEY UPDATE
          queue_status = 'APPROVED',
          processed_at = CURRENT_TIMESTAMP,
          processed_by = ${user.id},
          reject_reason = NULL,
          updated_at = CURRENT_TIMESTAMP
      `
    })

    return { id: courseId, status: 'PUBLISHED' }
  }

  async rejectCourseByAdmin(token: string, courseId: number, reason: string) {
    const user = this.verifyToken(token)
    this.assertRole(user, ['ADMIN'])
    await this.getUserOrThrow(user.id)

    if (!Number.isFinite(courseId) || courseId <= 0) {
      throw new BadRequestException('Invalid course id')
    }

    const rejectReason = reason.trim()
    if (!rejectReason) {
      throw new BadRequestException('Reject reason is required')
    }

    const rows = await this.prisma.$queryRaw<{ id: number }[]>`
      SELECT id
      FROM course_service_db.courses
      WHERE id = ${courseId}
      LIMIT 1
    `

    if (rows.length === 0) {
      throw new BadRequestException('Course not found')
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        UPDATE course_service_db.courses
        SET
          status = 'REJECTED',
          reject_reason = ${rejectReason},
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ${courseId}
        LIMIT 1
      `

      await tx.$executeRaw`
        INSERT INTO course_service_db.course_review_queue
          (course_id, queue_status, submitted_at, processed_at, processed_by, reject_reason)
        VALUES
          (${courseId}, 'REJECTED', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, ${user.id}, ${rejectReason})
        ON DUPLICATE KEY UPDATE
          queue_status = 'REJECTED',
          processed_at = CURRENT_TIMESTAMP,
          processed_by = ${user.id},
          reject_reason = ${rejectReason},
          updated_at = CURRENT_TIMESTAMP
      `
    })

    return { id: courseId, status: 'REJECTED', reject_reason: rejectReason }
  }
}
