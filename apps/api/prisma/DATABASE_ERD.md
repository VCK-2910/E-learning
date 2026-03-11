# E-learning Platform - Database Entity Relationship Diagram (ERD)

## Entity Relationships Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     E-LEARNING PLATFORM DATABASE ARCHITECTURE               │
└─────────────────────────────────────────────────────────────────────────────┘

                               ┌─────────────┐
                               │   USERS     │
                               │  uid, email │
                               │role, status │
                               └──────┬──────┘
                                      │
                    ┌─────────────────┼──────────────────┐
                    │                 │                  │
              ┌─────▼─────┐    ┌──────▼────────┐   ┌────▼────────┐
              │ COURSES   │    │  ENROLLMENTS  │   │  WALLETS    │
              │(Instructor)    │(Learner)      │   │ (Instructor)│
              └─────┬─────┘    └──────┬────────┘   └─────────────┘
                    │                 │
         ┌──────────┼──────────┐      │
         │          │          │      │
    ┌────▼──┐  ┌────▼─────┐  ┌───▼────┐      ┌────────────────┐
    │ ORDERS│  │REVIEWS   │  │CHAPTERS│      │AUDIT_LOGS      │
    └────────┘  └──────────┘  └────┬───┘      │(all entities)  │
                                   │          └────────────────┘
                              ┌────▼────┐
                              │ LESSONS │
                              └────┬────┘
                                   │
                    ┌──────────────┼──────────────┐
                    │              │              │
                ┌───▼──┐      ┌────▼────┐   ┌────▼────┐
                │QUIZZES      │QUIZ_QUES│   │LESSON_  │
                │(QUIZ type)  │TIONS    │   │PROGRESS │
                └────────┘    └─────────┘   └─────────┘

                         ┌──────────────────┐
                         │PAYOUT_REQUESTS   │
                         │ (from Instructors)
                         └──────────────────┘

                         ┌──────────────────┐
                         │  CATEGORIES      │
                         │ (for Courses)    │
                         └──────────────────┘
```

## Table Relationships Details

### Users-Centric Relationships
```
USER (role: LEARNER)
├── has many → ENROLLMENTS (learner_id)
│   ├── has many → LESSON_PROGRESS (enrollment_id, user_id)
│   └── belongs to → COURSE (course_id)
├── has many → ORDERS (learner_id)
├── has many → REVIEWS (learner_id)
└── has many → AUDIT_LOGS (user_id)

USER (role: INSTRUCTOR)
├── has many → COURSES (instructor_id)
│   ├── has many → CHAPTERS (course_id)
│   │   └── has many → LESSONS (chapter_id)
│   │       ├── has one → QUIZ (lesson_id)
│   │       │   └── has many → QUIZ_QUESTIONS (quiz_id)
│   │       └── has many → LESSON_PROGRESS (lesson_id)
│   ├── has many → ENROLLMENTS (course_id)
│   ├── has many → ORDERS (course_id)
│   └── has many → REVIEWS (course_id)
├── has one → WALLET (instructor_id)
├── has many → PAYOUT_REQUESTS (instructor_id)
└── has many → AUDIT_LOGS (user_id)

USER (role: ADMIN)
└── has many → AUDIT_LOGS (user_id, for tracking admin actions)
```

### Financial Flow
```
COURSES (price)
    ↓
ORDERS (amount, status: PAID)
    ↓ [Platform Fee Deduction]
    ↓
WALLETS (balance, totalEarned)
    ↓ [Instructor Withdrawal]
    ↓
PAYOUT_REQUESTS (amount, status: PAID, proofUrl, transactionId)
```

### Learning Progress Flow
```
ENROLLMENTS (status: IN_PROGRESS)
    ├── links to COURSE + LEARNER
    └── tracks many LESSON_PROGRESS
        ├── video_timestamp tracking
        ├── completion status (>90% watched)
        └── updates ENROLLMENT.progressPct
```

## Key Constraints & Cardinalities

| Relationship | Cardinality | Constraint | Notes |
|---|---|---|---|
| User → Wallet | 1:1 (INSTRUCTOR only) | UNIQUE instructorId | One wallet per instructor |
| User → Courses | 1:N | FK: instructorId | Instructor has many courses |
| User → Enrollments | 1:N | FK: learnerId | Learner enrolls in courses |
| Course → Category | N:1 | FK: categoryId (SET NULL) | Multiple courses per category |
| Course → Chapters | 1:N | FK: courseId (CASCADE) | Course has ordered chapters |
| Chapter → Lessons | 1:N | FK: chapterId (CASCADE) | Chapter has ordered lessons |
| Lesson → Quiz | 1:1 (conditional) | FK: lessonId (UNIQUE) | Video/Doc:no quiz, Quiz:yes |
| Enrollment → LessonProgress | 1:N | FK: enrollmentId (CASCADE) | Track each lesson per enrollment |
| Course → Enrollments | 1:N | FK: courseId (CASCADE) | Multiple learners per course |
| Course → Orders | 1:N | FK: courseId (CASCADE) | Purchase history |
| Order → User(Learner) | N:1 | FK: learnerId | Purchase records |

## Cascading Delete Behavior

When a record is deleted, CASCADE rules ensure data consistency:

```
DELETE Course 
    → Deletes all Chapters 
        → Deletes all Lessons 
            → Deletes all Quizzes & Quiz Questions
            → Deletes all Lesson Progress
    → Deletes all Enrollments
    → Deletes all Orders
    → Deletes all Reviews

DELETE User (INSTRUCTOR)
    → Deletes all Courses (and cascade above)
    → Deletes Wallet
    → Deletes Payout Requests
    → Audit Logs: userId → NULL (SET NULL)

DELETE User (LEARNER)
    → Deletes all Enrollments
    → Deletes all Orders
    → Deletes all Reviews
    → Deletes all Lesson Progress
    → Audit Logs: userId → NULL (SET NULL)
```

## Unique Constraints (Business Logic)

| Table | Columns | Purpose |
|---|---|---|
| users | email | Prevent duplicate accounts |
| categories | name, slug | Prevent duplicate categories |
| enrollments | learnerId, courseId | Prevent duplicate enrollment |
| reviews | courseId, learnerId | One review per user per course |
| lesson_progress | enrollmentId, lessonId | Track once per lesson |
| wallets | instructorId | One wallet per instructor |
| quizzes | lessonId | One quiz per lesson |

## Indices Strategy

### Performance Critical Indices
```
Index Type          | Tables                    | Purpose
────────────────────┼──────────────────────────┼─────────────────
Foreign Key         | All FK columns           | Join optimization
Status/Enum         | status, role, type       | Filtering queries
Timestamp-based     | createdAt, publishedAt   | Date range queries
Unique              | email, slug              | Duplicate prevention
Composite           | learnerId+courseId       | Common joins
Denormalized (userId)| lesson_progress.userId  | User activity O(1)
```

### Query Optimization Examples

**Find Published Courses by Category** (2 indices used)
```sql
SELECT * FROM courses 
WHERE categoryId = 1 AND status = 'PUBLISHED'
├─ Index: courses(categoryId)
└─ Index: courses(status)
```

**Get Learner's Progress** (denormalized lookup)
```sql
SELECT * FROM lesson_progress 
WHERE userId = 'learner-123' AND isCompleted = false
├─ Index: lesson_progress(userId)       ← Fast!
└─ Index: lesson_progress(isCompleted)
```

**Recent Orders Dashboard** (composite + timestamp)
```sql
SELECT * FROM orders 
WHERE learnerId = 'xxx' 
ORDER BY createdAt DESC LIMIT 20
├─ Index: orders(learnerId, createdAt)  ← Efficient sort
```

## Data Types Rationale

| Field | Type | Why |
|---|---|---|
| id (User) | CUID | Privacy: non-sequential, non-guessable |
| id (other) | Serial | Simple, auto-increment, sufficient |
| email | VARCHAR(255) | RFC 5321: max 254 chars + leeway |
| password | VARCHAR(255) | bcrypt hashes are ~60 chars |
| price, amount | DECIMAL(12,2) | Accounting: exact decimal precision |
| rating | SmallInt | 1-5 range: efficient storage |
| lastTimestamp | Int | Video position in seconds |
| options, bankInfo | JSON | Flexible: quiz answers, bank details |
| changes | JSON | Audit: before/after state |

## Scalability Considerations

### Phase 2 Enhancements
```
Add Tables:
├── certificates (user_id, course_id, issued_at)
├── discussions (lesson_id, user_id, comment, parent_id)
├── course_stats (course_id, date, views, conversions)
├── coupons (code, discount, max_uses, expiry)
└── subscriptions (user_id, tier_id, expires_at)

Add Indices:
├── courses(publishedAt, instructorId) for trending
├── orders(createdAt, status) for reporting
└── audit_logs(createdAt, action) for compliance
```

### Sharding Strategy (Phase 3)
```
Shard Key: learnerId (by user)
├── users → All (replicate across shards)
├── courses → All (replicate or shared)
├── enrollments → By learnerId (shard-specific)
├── orders → By learnerId (shard-specific)
└── lesson_progress → By learnerId (shard-specific)
```

## Backup & Recovery Points

### Critical Data (Always Backup First)
1. **Orders** - Payment records (financial, PCI-DSS)
2. **Wallets** - Instructor earnings
3. **Users** - Account data
4. **Audit Logs** - Compliance records

### Cleanup Safe (Can Restore Later)
1. Enrollments (except completed)
2. Lesson Progress
3. Reviews (unless archived)

### Recovery RTO/RPO Goals
- RTO (Recovery Time Objective): < 1 hour
- RPO (Recovery Point Objective): < 15 minutes
