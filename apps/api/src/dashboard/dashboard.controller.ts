import { Body, Controller, Delete, Get, Headers, HttpException, HttpStatus, Param, Post, Put, Query } from '@nestjs/common'
import { DashboardService } from './dashboard.service'

@Controller('api/v1')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  private extractToken(authHeader: string) {
    const token = authHeader?.replace('Bearer ', '')
    if (!token) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED)
    }
    return token
  }

  @Get('courses/public')
  async getPublicCourses(@Query('limit') limit?: string) {
    try {
      const data = await this.dashboardService.getPublicCourses(Number(limit || 8))
      return { success: true, message: 'Lay danh sach khoa hoc cong khai thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch public courses',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('instructor/overview')
  async getInstructorOverview(@Headers('authorization') auth: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getInstructorOverview(token)
      return { success: true, message: 'Lay tong quan giang vien thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch instructor overview',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('instructor/courses')
  async getInstructorCourses(@Headers('authorization') auth: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getInstructorCourses(token)
      return { success: true, message: 'Lay danh sach khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch instructor courses',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Post('instructor/courses')
  async createInstructorCourse(
    @Headers('authorization') auth: string,
    @Body()
    body: {
      title?: string
      description?: string
      price?: number
      thumbnail_url?: string
    }
  ) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.createInstructorCourse(token, {
        title: body.title || '',
        description: body.description || '',
        price: Number(body.price || 0),
        thumbnail_url: body.thumbnail_url || '',
      })
      return { success: true, message: 'Tao khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to create course',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('instructor/courses/:id')
  async getInstructorCourseById(@Headers('authorization') auth: string, @Param('id') id: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getInstructorCourseById(token, Number(id))
      return { success: true, message: 'Lay chi tiet khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch course detail',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Put('instructor/courses/:id')
  async updateInstructorCourse(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body()
    body: {
      title?: string
      description?: string
      price?: number
      thumbnail_url?: string
    }
  ) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.updateInstructorCourse(token, Number(id), {
        title: body.title,
        description: body.description,
        price: body.price !== undefined ? Number(body.price) : undefined,
        thumbnail_url: body.thumbnail_url,
      })
      return { success: true, message: 'Cap nhat khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to update course',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Delete('instructor/courses/:id')
  async deleteInstructorCourse(@Headers('authorization') auth: string, @Param('id') id: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.deleteInstructorCourse(token, Number(id))
      return { success: true, message: 'Xoa khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to delete course',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('instructor/revenue')
  async getInstructorRevenue(@Headers('authorization') auth: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getInstructorRevenue(token)
      return { success: true, message: 'Lay doanh thu thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch instructor revenue',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('learner/overview')
  async getLearnerOverview(@Headers('authorization') auth: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getLearnerOverview(token)
      return { success: true, message: 'Lay tong quan hoc vien thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch learner overview',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('admin/overview')
  async getAdminOverview(@Headers('authorization') auth: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getAdminOverview(token)
      return { success: true, message: 'Lay tong quan admin thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch admin overview',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('admin/revenue')
  async getAdminRevenue(
    @Headers('authorization') auth: string,
    @Query('period') period?: '7D' | '30D' | 'THIS_MONTH' | 'CUSTOM',
    @Query('from') from?: string,
    @Query('to') to?: string
  ) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getAdminRevenue(token, {
        period: period?.toUpperCase() as '7D' | '30D' | 'THIS_MONTH' | 'CUSTOM' | undefined,
        from,
        to,
      })
      return { success: true, message: 'Lay doanh thu admin thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch admin revenue',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('admin/payouts')
  async getAdminPayouts(@Headers('authorization') auth: string, @Query('status') status?: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getAdminPayoutRequests(
        token,
        (status?.toUpperCase() as 'ALL' | 'PENDING' | 'PROCESSING' | 'PAID' | 'REJECTED' | 'CANCELLED') || 'PENDING'
      )
      return { success: true, message: 'Lay danh sach payout thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch payouts',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Put('admin/payouts/:id/process')
  async processAdminPayout(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body()
    body: {
      action?: 'MARK_PAID' | 'REJECT'
      transaction_ref?: string
      proof_url?: string
      admin_note?: string
      reject_reason?: string
    }
  ) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.processAdminPayout(token, Number(id), {
        action: body.action,
        transaction_ref: body.transaction_ref,
        proof_url: body.proof_url,
        admin_note: body.admin_note,
        reject_reason: body.reject_reason,
      })
      return { success: true, message: 'Xu ly payout thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to process payout',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Get('admin/courses')
  async getAdminCourses(@Headers('authorization') auth: string, @Query('status') status?: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.getAdminCourses(
        token,
        (status?.toUpperCase() as 'ALL' | 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED') ||
          'ALL'
      )
      return { success: true, message: 'Lay danh sach khoa hoc admin thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to fetch admin courses',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Put('admin/courses/:id/approve')
  async approveCourseByAdmin(@Headers('authorization') auth: string, @Param('id') id: string) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.approveCourseByAdmin(token, Number(id))
      return { success: true, message: 'Duyet khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to approve course',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Put('admin/courses/:id/reject')
  async rejectCourseByAdmin(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() body: { reason?: string }
  ) {
    try {
      const token = this.extractToken(auth)
      const data = await this.dashboardService.rejectCourseByAdmin(token, Number(id), body.reason || '')
      return { success: true, message: 'Tu choi khoa hoc thanh cong', data, errors: null }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to reject course',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }
}
