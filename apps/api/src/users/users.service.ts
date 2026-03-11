import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import * as jwt from 'jsonwebtoken'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  private verifyToken(token: string): { id: string; email: string; role: string } {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'your-secret-key-change-in-production'
      ) as { id: string; email: string; role: string }
      return decoded
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired token')
    }
  }

  async getProfile(token: string) {
    const decoded = this.verifyToken(token)

    const user = await this.prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    })

    if (!user) {
      throw new UnauthorizedException('User not found')
    }

    return {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      role: user.role,
      avatar: user.avatarUrl,
      created_at: user.createdAt,
    }
  }

  async updateProfile(
    token: string,
    updateDto: { fullName?: string; avatarUrl?: string }
  ) {
    const decoded = this.verifyToken(token)

    const updated = await this.prisma.user.update({
      where: { id: decoded.id },
      data: {
        ...(updateDto.fullName && { fullName: updateDto.fullName }),
        ...(updateDto.avatarUrl && { avatarUrl: updateDto.avatarUrl }),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
      },
    })

    return {
      id: updated.id,
      email: updated.email,
      full_name: updated.fullName,
      role: updated.role,
      avatar: updated.avatarUrl,
      created_at: updated.createdAt,
    }
  }
}
