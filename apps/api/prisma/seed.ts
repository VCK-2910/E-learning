import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcrypt'
import { randomUUID } from 'crypto'

const prisma = new PrismaClient()

async function upsertUser(params: {
  email: string
  passwordHash: string
  fullName: string
  role: 'LEARNER' | 'INSTRUCTOR' | 'ADMIN'
  bio?: string
  avatarUrl?: string
}) {
  return prisma.user.upsert({
    where: { email: params.email },
    update: {
      fullName: params.fullName,
      role: params.role,
      bio: params.bio,
      avatarUrl: params.avatarUrl,
      status: 'ACTIVE',
      emailVerified: true,
      lastLoginAt: null,
      passwordHash: params.passwordHash,
    },
    create: {
      id: randomUUID(),
      email: params.email,
      passwordHash: params.passwordHash,
      fullName: params.fullName,
      role: params.role,
      bio: params.bio,
      avatarUrl: params.avatarUrl,
      status: 'ACTIVE',
      emailVerified: true,
      lastLoginAt: null,
    },
  })
}

async function main() {
  console.log('Seeding user_service_db...')

  const adminPassword = await bcrypt.hash('Admin@123456', 10)
  const instructorPassword = await bcrypt.hash('Instructor@123', 10)
  const learnerPassword = await bcrypt.hash('Learner@12345', 10)

  const [admin, instructor1, instructor2, learner1, learner2] = await Promise.all([
    upsertUser({
      email: 'admin@elearning.local',
      passwordHash: adminPassword,
      fullName: 'Platform Admin',
      role: 'ADMIN',
    }),
    upsertUser({
      email: 'instructor1@elearning.local',
      passwordHash: instructorPassword,
      fullName: 'Nguyen Van Giang Vien',
      role: 'INSTRUCTOR',
      bio: 'Chuyen gia React va Node.js',
      avatarUrl: 'https://via.placeholder.com/400?text=Instructor1',
    }),
    upsertUser({
      email: 'instructor2@elearning.local',
      passwordHash: instructorPassword,
      fullName: 'Tran Thi Thiet Ke',
      role: 'INSTRUCTOR',
      bio: 'UI/UX Designer',
      avatarUrl: 'https://via.placeholder.com/400?text=Instructor2',
    }),
    upsertUser({
      email: 'learner1@elearning.local',
      passwordHash: learnerPassword,
      fullName: 'Pham Van Hoc Vien',
      role: 'LEARNER',
      avatarUrl: 'https://via.placeholder.com/400?text=Learner1',
    }),
    upsertUser({
      email: 'learner2@elearning.local',
      passwordHash: learnerPassword,
      fullName: 'Vu Thi Hoc Tap',
      role: 'LEARNER',
      avatarUrl: 'https://via.placeholder.com/400?text=Learner2',
    }),
  ])

  console.log('Seeded users:')
  console.log(`- ${admin.email}`)
  console.log(`- ${instructor1.email}`)
  console.log(`- ${instructor2.email}`)
  console.log(`- ${learner1.email}`)
  console.log(`- ${learner2.email}`)
  console.log('Seed completed successfully.')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
