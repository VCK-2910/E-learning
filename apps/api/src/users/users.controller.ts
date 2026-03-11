import { Controller, Get, Put, Body, Headers, HttpException, HttpStatus } from '@nestjs/common'
import { UsersService } from './users.service'

@Controller('api/v1/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile')
  async getProfile(@Headers('authorization') auth: string) {
    try {
      const token = auth?.replace('Bearer ', '')
      if (!token) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED)
      }

      const user = await this.usersService.getProfile(token)
      return {
        success: true,
        message: 'Lay thong tin profile thanh cong',
        data: user,
        errors: null,
      }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to get profile',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }

  @Put('profile')
  async updateProfile(
    @Headers('authorization') auth: string,
    @Body()
    updateDto: { fullName?: string; full_name?: string; avatarUrl?: string; avatar_url?: string }
  ) {
    try {
      const token = auth?.replace('Bearer ', '')
      if (!token) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED)
      }

      const normalizedUpdateDto = {
        fullName: updateDto.fullName || updateDto.full_name,
        avatarUrl: updateDto.avatarUrl || updateDto.avatar_url,
      }

      const user = await this.usersService.updateProfile(token, normalizedUpdateDto)
      return {
        success: true,
        message: 'Cap nhat profile thanh cong',
        data: user,
        errors: null,
      }
    } catch (error) {
      throw new HttpException(
        {
          success: false,
          message: error instanceof Error ? error.message : 'Failed to update profile',
          data: null,
          errors: null,
        },
        error instanceof HttpException ? error.getStatus() : HttpStatus.BAD_REQUEST
      )
    }
  }
}
