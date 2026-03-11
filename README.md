# E-learning Platform MVP

Nền tảng học trực tuyến kết nối **Giảng viên** (Instructors) và **Học viên** (Learners) trong một hệ sinh thái giáo dục số.

## 🏗️ Project Structure

```
E-learning/
├── apps/
│   ├── web/                 # Next.js Frontend
│   │   ├── src/
│   │   │   ├── app/         # App Router pages
│   │   │   ├── components/  # React components
│   │   │   ├── styles/      # Global styles
│   │   │   └── lib/         # Utilities & hooks
│   │   ├── public/          # Static assets
│   │   └── package.json
│   └── api/                 # NestJS Backend
│       ├── src/
│       │   ├── auth/        # Authentication module
│       │   ├── courses/     # Course management
│       │   ├── learning/    # Learning progress
│       │   ├── payments/    # Payment & orders
│       │   ├── common/      # Common utilities
│       │   └── main.ts      # Entry point
│       ├── prisma/          # Database schema
│       └── package.json
├── packages/
│   └── shared/              # Shared types & utilities
├── docker-compose.yml
├── pnpm-workspace.yaml
└── plan.md                  # Business requirements
```

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 14 + React 18
- **Language:** TypeScript
- **Styling:** Tailwind CSS + Radix UI
- **State Management:** Zustand
- **Data Fetching:** TanStack Query (React Query)
- **Video Player:** Video.js
- **Authentication:** NextAuth.js

### Backend
- **Framework:** NestJS
- **Language:** TypeScript
- **Database:** MySQL 8.0+
- **ORM:** Prisma
- **Caching:** Redis
- **Queue:** BullMQ
- **API Docs:** Swagger/OpenAPI
- **Security:** JWT + bcrypt + Helmet

### Infrastructure
- **Containerization:** Docker & Docker Compose
- **Storage:** AWS S3
- **Video Processing:** AWS MediaConvert
- **CDN:** AWS CloudFront
- **CI/CD:** GitHub Actions
- **Email:** SendGrid / AWS SES

## ⚡ Quick Start - Database Setup

**🔥 FIRST TIME SETUP?** → Read [`QUICK_START_DATABASE.md`](QUICK_START_DATABASE.md)

This guide provides fast steps to get MySQL 8.0 running locally (Docker alternative included).

## 📦 Installation

### Prerequisites
- Node.js 20+
- pnpm 8.0+
- Docker & Docker Compose (for containerized setup)
- MySQL 8.0+ (if running locally)
- Redis (if running locally)

### Setup

```bash
# Install dependencies using pnpm workspaces
pnpm install

# Copy environment file
cp .env.example .env

# Run migrations (after backend setup)
cd apps/api
pnpm prisma migrate dev

# Start development servers
pnpm dev
```

### With Docker Compose

```bash
# Build and start all services
pnpm docker:build
pnpm docker:up

# View logs
pnpm docker:logs

# Stop services
pnpm docker:down
```

## 🚀 Available Commands

- `pnpm dev` - Start all services in development mode
- `pnpm build` - Build all applications
- `pnpm start` - Start all services in production mode
- `pnpm lint` - Run linter across all packages
- `pnpm test` - Run tests across all packages
- `pnpm type-check` - Type-check all applications

## 📚 Architecture Decisions

### Monorepo Structure
- Uses **pnpm workspaces** for efficient dependency management
- Modular architecture ready to scale to microservices (Phase 2)
- Shared types and utilities via `@elearning/shared` package

### Database
- **MySQL** for ACID compliance (critical for payments)
- **Prisma ORM** for type-safe database access
- Migration versioning with Prisma Migrate

### Caching Strategy
- **Redis** for session management and rate limiting
- Cache layers for frequently accessed data (categories, trending courses)

### Video Handling
- **HLS streaming** with AES-128 encryption for DRM
- **Progressive enhancement** - fallback to MP4 for unsupported browsers
- **Adaptive bitrate** (480p, 720p, 1080p)

## 🔐 Security

- **JWT-based authentication** with refresh tokens
- **Password hashing** with bcrypt
- **CORS** enabled and configured
- **Helmet.js** for HTTP security headers
- **Input validation** with Zod/class-validator
- **Rate limiting** via Redis
- **PCI-DSS compliant** payment processing

## 📊 Environment Variables

See `.env.example` for all available configuration options:
- Database credentials
- JWT secrets
- Payment gateway keys (VNPAY, MoMo)
- AWS credentials
- Email service API keys

## 🔄 Development Workflow

1. Create a feature branch: `git checkout -b feature/user-story`
2. Make changes in appropriate app/package
3. Run `pnpm lint` and `pnpm type-check`
4. Commit with conventional commits: `feat: add new feature`
5. Create a pull request for review

## 📖 API Documentation

Swagger API docs available at: `http://localhost:3001/api/docs`

## 🚢 Deployment

### Docker Deployment
```bash
docker-compose up -d
```

### Production Checklist
- [ ] Update `.env` with production values
- [ ] Enable HTTPS/SSL
- [ ] Configure CDN (CloudFront)
- [ ] Set up database backups
- [ ] Configure monitoring & logging
- [ ] Enable rate limiting
- [ ] Review security settings

## 📝 License

MIT

## 👥 Team

E-learning Platform Development Team

---

**Status:** 🎯 MVP Phase - Active Development
