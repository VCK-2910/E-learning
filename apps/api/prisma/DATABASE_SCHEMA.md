# E-learning Database Schema Documentation

## Overview
The database is structured to support a multi-role e-learning platform with learners, instructors, and admins. It follows a normalized design with proper relationships, indices for performance, and audit logging.

## Core Tables

### Users (users)
Stores all user account data (Learners, Instructors, Admins)
- **Primary Key:** id (CUID)
- **Unique Constraints:** email
- **Key Fields:** role, status, fullName, bio, avatarUrl
- **Indices:** email, role, status

### Authentication & Authorization
- **Role enum:** LEARNER, INSTRUCTOR, ADMIN
- **Status enum:** ACTIVE, INACTIVE, BANNED
- **Password:** bcrypt-hashed, nullable for OAuth users

---

## Course Management

### Categories (categories)
Taxonomy for grouping courses
- **slug:** URL-friendly identifier
- **Related:** courses (one-to-many)

### Courses (courses)
Main course information
- **Status tracking:** DRAFT → PENDING_REVIEW → PUBLISHED (or REJECTED)
- **publishedAt:** For filtering published courses
- **Relations:** instructor (User), category
- **Key Fields:** title, description, price, thumbnailUrl

### Chapters (chapters)
Course sections with ordering
- **orderIndex:** For drag-and-drop reordering
- **Relations:** course, lessons

### Lessons (lessons)
Individual course components
- **type:** VIDEO | DOCUMENT | QUIZ
- **orderIndex:** Position within chapter
- **duration:** Video length in seconds
- **contentUrl:** S3/CDN URL to video or PDF
- **Relations:** chapter, quiz, progress tracking

### Quizzes & Quiz Questions (quizzes, quiz_questions)
Quiz configuration and question bank
- **options:** JSON format for multi-select answers
- **explanation:** Optional detailed explanation for students

---

## Learning & Progress

### Enrollments (enrollments)
Tracks learner enrollment in courses
- **Unique Constraint:** learnerId + courseId (prevent duplicates)
- **Status:** IN_PROGRESS | COMPLETED
- **progressPct:** Overall course completion percentage
- **enrolledAt, completedAt:** Timestamp tracking

### LessonProgress (lesson_progress)
Fine-grained tracking of video/quiz progress
- **Unique Constraint:** enrollmentId + lessonId
- **lastTimestamp:** Current video position (seconds)
- **isCompleted:** True when >90% watched or quiz passed
- **userId:** Denormalized for quick queries without joins
- **completedAt:** When lesson was first completed

### Reviews (reviews)
Course ratings and feedback
- **Unique Constraint:** courseId + learnerId (one review per student)
- **rating:** 1-5 stars (SmallInt for efficiency)
- **Related:** course, learner

---

## Financial & Sales

### Orders (orders)
Purchase transactions
- **id:** CUID-based order ID (privacy/obfuscation)
- **status:** PENDING | PAID | FAILED | CANCELLED
- **paymentMethod:** VNPAY | MOMO
- **transactionId:** Payment gateway reference
- **paidAt:** When payment was confirmed
- **Indices:** learnerId, courseId, status, createdAt (for reports)

### Wallets (wallets)
Instructor earnings tracking (1:1 with INSTRUCTOR users)
- **balance:** Available balance (after platform fees)
- **totalEarned:** Lifetime earnings
- **totalWithdrawn:** Total amount successfully withdrawn

### PayoutRequests (payout_requests)
Withdrawal requests from instructors
- **bankInfo:** JSON with bank account details
- **status:** PENDING | PROCESSING | PAID | REJECTED
- **proofUrl:** S3 URL to payment proof (receipt)
- **transactionId:** Bank transfer reference
- **processedAt:** Timestamp when admin marked as paid

---

## Audit & Compliance

### AuditLogs (audit_logs)
Complete action history for compliance
- **action:** Type of action (COURSE_CREATED, USER_BANNED, PAYOUT_PROCESSED, etc.)
- **entityType:** Model name (User, Course, Order, etc.)
- **entityId:** ID of affected entity
- **changes:** JSON diff of before/after state
- **ipAddress, userAgent:** Request context for security

**Usage:** Track sensitive operations, detect suspicious activity, generate compliance reports

---

## Performance Optimizations

### Indices Strategy
1. **Foreign Key Indices:** instructorId, categoryId, lessonId, etc.
2. **Search Indices:** email, slug
3. **Status/State Indices:** role, course status, order status
4. **Time-based Indices:** createdAt for reports, publishedAt for filtering
5. **Progress Indices:** isCompleted for progress queries
6. **Denormalized Indices:** userId in LessonProgress for O(1) lookups

### Query Optimization Tips
- Use `.include()` or `.select()` to avoid N+1 queries
- Leverage indices for filtering (status, timestamps)
- Aggregate queries at DB level when possible
- Cache frequently accessed data (categories, published courses)

---

## Data Retention & Archival

### Soft Delete Pattern (Not Implemented Yet)
Consider adding:
```prisma
model User {
  ...
  deletedAt DateTime?
  
  @@index([deletedAt])
}
```
Then always filter `WHERE deletedAt IS NULL` in queries.

### Archival Strategy
- Orders and PayoutRequests: Keep indefinitely for audit
- LessonProgress: Archive after course completion + 1 year
- Reviews: Keep for content quality insights
- AuditLogs: Retain for minimum 7 years (compliance)

---

## Database Constraints & Rules

### Business Logic Constraints
1. **One Wallet per Instructor:** Unique index on instructorId
2. **One Enrollment per Course:** Unique(learnerId, courseId)
3. **One Review per Course:** Unique(courseId, learnerId)
4. **No Duplicate Orders:** Typically enforced at application layer
5. **Cascade Deletes:** Courses → Chapters → Lessons → Progress
   - Deleted course removes all related data

### Data Validation (Application Layer)
- Email format validation
- Password complexity: 8+ chars, 1 uppercase, 1 lowercase, 1 number
- Price: ≥ 0, max 2 decimal places
- Rating: 1-5
- Progress percentage: 0-100

---

## Migration Strategy

### Initial Setup
```bash
npm run db:migrate:dev -- --name init
npm run db:seed
```

### For Production
```bash
npm run db:migrate:deploy  # CI/CD step
```

### Development Workflow
```bash
npm run db:migrate:dev     # Create + apply migration
npm run db:reset           # Reset to clean state
npm run db:seed            # Populate seed data
```

---

## Common Queries

### Get Course with Progress
```typescript
const enrollment = await prisma.enrollment.findUnique({
  where: { learnerId_courseId: { learnerId: 'userId', courseId: 1 } },
  include: {
    course: { include: { instructor: true, chapters: { include: { lessons: true } } } },
    lessonProgress: true,
  },
});
```

### Get Instructor Dashboard Metrics
```typescript
const metrics = await prisma.order.groupBy({
  by: ['courseId'],
  where: { status: 'PAID', course: { instructorId: 'instructorId' } },
  _sum: { amount: true },
  _count: true,
});
```

### Track Learner Activity
```typescript
const activity = await prisma.lessonProgress.findMany({
  where: { userId: 'learnerId' },
  include: { lesson: { include: { chapter: { include: { course: true } } } } },
  orderBy: { updatedAt: 'desc' },
});
```

---

## Future Enhancements (Phase 2)

- Certificate table for course completion
- Discussion/Comments on lessons
- Discount Coupons & Promotional codes
- Subscription tiers for premium courses
- Video statistics (views, completion rate, etc.)
- User activity timeline
- Full-text search on courses & lessons
