import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import * as jwt from 'jsonwebtoken'
import * as bcrypt from 'bcrypt'
import { randomUUID } from 'crypto'

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  private normalizeRole(input?: string): 'LEARNER' | 'INSTRUCTOR' {
    if (!input) return 'LEARNER'
    const normalized = input.toUpperCase()

    if (normalized === 'STUDENT' || normalized === 'LEARNER') {
      return 'LEARNER'
    }

    if (normalized === 'INSTRUCTOR') {
      return 'INSTRUCTOR'
    }

    throw new BadRequestException('Invalid role. Allowed roles: STUDENT, INSTRUCTOR')
  }

  async login(email: string, password: string) {
    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    })

    if (!user) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const passwordHash = user.passwordHash || ''
    const isPasswordValid = await bcrypt.compare(password, passwordHash)
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials')
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    )

    return {
      token,
      expires_in: 7 * 24 * 60 * 60,
      user_info: {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        role: user.role,
        avatar: user.avatarUrl,
      },
    }
  }

  async register(fullName: string, email: string, password: string, role: string = 'LEARNER') {
    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      throw new BadRequestException('Email already registered')
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const normalizedRole = this.normalizeRole(role)

    // Create user
    const user = await this.prisma.user.create({
      data: {
        id: randomUUID(),
        email,
        fullName,
        passwordHash: hashedPassword,
        role: normalizedRole,
      },
    })

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '7d' }
    )

    return {
      token,
      expires_in: 7 * 24 * 60 * 60,
      user_info: {
        id: user.id,
        email: user.email,
        full_name: user.fullName,
        role: user.role,
        avatar: user.avatarUrl,
      },
    }
  }
}
