import { Controller, Post, Body, HttpCode, HttpException, HttpStatus } from '@nestjs/common'
import { AuthService } from './auth.service'

@Controller('api/v1/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: { email?: string; password?: string }) {
    try {
      const email = loginDto.email?.trim().toLowerCase()
      const password = loginDto.password || ''

      if (!email || !password) {
        throw new HttpException(
          {
            success: false,
            message: 'Email va mat khau la bat buoc',
            data: null,
            errors: [{ field: 'email|password', code: 'REQUIRED' }],
          },
          HttpStatus.BAD_REQUEST
        )
      }

      const result = await this.authService.login(email, password)
      return {
        success: true,
        message: 'Dang nhap thanh cong',
        data: result,
        errors: null,
      }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Authentication failed',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.UNAUTHORIZED
      )
    }
  }

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body()
    registerDto: {
      fullName?: string
      full_name?: string
      email?: string
      password?: string
      role?: 'LEARNER' | 'INSTRUCTOR' | 'STUDENT'
    }
  ) {
    try {
      const fullName = (registerDto.fullName || registerDto.full_name || '').trim()
      const email = registerDto.email?.trim().toLowerCase() || ''
      const password = registerDto.password || ''

      if (!fullName || !email || !password) {
        throw new HttpException(
          {
            success: false,
            message: 'Vui long nhap day du thong tin',
            data: null,
            errors: [{ field: 'full_name|email|password', code: 'REQUIRED' }],
          },
          HttpStatus.BAD_REQUEST
        )
      }

      const result = await this.authService.register(
        fullName,
        email,
        password,
        registerDto.role || 'LEARNER'
      )
      return {
        success: true,
        message: 'Dang ky thanh cong',
        data: result,
        errors: null,
      }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Registration failed',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }
}
