# Database Data Flow & Process Maps

## Business Process Data Flows

### 1. Course Creation & Publishing Flow

```
INSTRUCTOR
    ↓
    [Create Course]
    ├── INSERT courses { instructorId, categoryId, title, description, price }
    │   ├── status = 'DRAFT'
    │   └── AI: instructorId index for fast queries
    │
    [Add Chapters]
    ├── INSERT chapters { courseId, title, orderIndex }
    │   └── AI: orderIndex for sorting
    │
    [Add Lessons]
    ├── INSERT lessons { chapterId, title, type, contentUrl, orderIndex }
    │   ├── type ∈ {VIDEO, DOCUMENT, QUIZ}
    │   └── AI: type index for filtering
    │
    [Add Quiz (if type=QUIZ)]
    ├── INSERT quizzes { lessonId, title, timeLimit, passingScore }
    ├── INSERT quiz_questions (lessonId, questionText, options, correctAnswer...)
    │
    [Publish Course]
    ├── UPDATE courses SET status = 'PUBLISHED', publishedAt = NOW()
    │   └── AI: publishedAt index for recent courses
    │
    [Update Wallet]
    └── No change until first purchase
    
Query: Get Instructor's Draft Courses
    → SELECT * FROM courses WHERE instructorId = 'xxx' AND status = 'DRAFT'
      Index used: (instructorId, status)
```

### 2. Course Purchase & Enrollment Flow

```
LEARNER
    ↓
    [Browse Published Courses]
    ├── SELECT * FROM courses WHERE status = 'PUBLISHED' AND publishedAt <= NOW()
    │   Index used: (status, publishedAt)
    │
    [Add to Cart + Checkout]
    ├── INSERT orders { learnerId, courseId, amount, status, transactionId }
    │   ├── status = 'PENDING'
    │   └── transactionId = 'PAY_' + UUID
    │
    ↓ [Payment Gateway - VNPAY/MOMO]
    │
    [Payment Confirmed]
    ├── Webhook receives payment confirmation
    ├── Verify: amount, transactionId, signature
    │
    [Create Enrollment (on successful payment)]
    ├── UPDATE orders SET status = 'PAID', paidAt = NOW()
    ├── INSERT enrollments { learnerId, courseId, status, enrolledAt }
    │   ├── status = 'IN_PROGRESS'
    │   ├── enrolledAt = NOW()
    │   ├── Unique: (learnerId, courseId) prevents duplicate
    │   └── AI: learnerId for learner's courses
    │
    [Credit Instructor's Wallet]
    ├── Calculate: amount - platformFee = instructorAmount
    ├── UPDATE wallets 
    │   ├── SET balance = balance + instructorAmount
    │   ├── SET totalEarned = totalEarned + instructorAmount
    │   WHERE instructorId = (course.instructorId)
    │
    [Create Audit Log]
    └── INSERT audit_logs { action: 'PAYMENT_COMPLETED', entityType: 'ORDER', ... }

Query: Learner's Active Enrollments
    → SELECT * FROM enrollments WHERE learnerId = 'xxx' AND status = 'IN_PROGRESS'
      Index used: (learnerId, status)

Query: Recent Orders (Dashboard)
    → SELECT * FROM orders WHERE learnerId = 'xxx' ORDER BY createdAt DESC LIMIT 10
      Index used: (learnerId, createdAt)
```

### 3. Learning Progress Tracking Flow

```
LEARNER watches LESSON
    ↓
    [User Clicks "Play Video"]
    ├── Get enrollment info
    ├── Fetch lesson details
    │
    [Video Player Starts]
    ├── SELECT lessons WHERE id = 'xxx'
    ├── SELECT enrollments WHERE learnerId = 'xxx' AND courseId = lessons.courseId
    │   Index used: (learnerId, courseId)
    │
    ↓ [Every 10 seconds - Video Position Update]
    │
    [Update Progress]
    ├── UPDATE lesson_progress SET
    │   ├── lastTimestamp = currentTime (in seconds)
    │   ├── watchedDuration = watchedDuration + 10
    │   WHERE enrollmentId = 'xxx' AND lessonId = 'xxx'
    │   Index used: (enrollmentId, lessonId)
    │
    ↓ [Video Ends / 90% Watched]
    │
    [Mark Lesson Complete]
    ├── Calculate watchPercentage = (watchedDuration / totalDuration) * 100
    ├── IF watchPercentage >= 90 THEN
    │   ├── UPDATE lesson_progress SET isCompleted = true, completedAt = NOW()
    │   ├── UPDATE enrollments SET
    │   │   ├── completedLessons = completedLessons + 1
    │   │   ├── progressPct = (completedLessons / totalLessons) * 100
    │   └── IF progressPct = 100 THEN status = 'COMPLETED', completedAt = NOW()
    │
    [Create Audit Log]
    └── INSERT audit_logs { action: 'LESSON_COMPLETED', entityType: 'LESSON_PROGRESS', ... }

Query: Resume Video (Learner's Last Position)
    → SELECT lastTimestamp FROM lesson_progress 
      WHERE enrollmentId = 'xxx' AND lessonId = 'xxx'
      Index used: (enrollmentId, lessonId) ← Fast O(1) lookup!

Query: Visual Progress Bar
    → SELECT completedLessons, progressPct FROM enrollments 
      WHERE learnerId = 'xxx' AND courseId = 'xxx'
      Index used: (learnerId, courseId)
```

### 4. Quiz Submission & Scoring Flow

```
LEARNER takes QUIZ
    ↓
    [Fetch Quiz]
    ├── SELECT quizzes WHERE lessonId = 'xxx'
    ├── SELECT quiz_questions WHERE quizId = 'xxx'
    │   Index used: (quizId)
    │
    [Display Questions]
    ├── Load question text, options, images
    ├── Start timer (timeLimit seconds)
    │
    ↓ [User Submits Answers]
    │
    [Record Submission]
    ├── Store userAnswers JSON:
    │   {
    │     "q1": "useState",
    │     "q2": "useEffect", 
    │     "q3": "useContext"
    │   }
    ├── INSERT lesson_progress SET options = userAnswers
    │
    [Calculate Score]
    ├── Compare userAnswers with correctAnswers
    ├── score = (correctCount / totalQuestions) * 100
    │
    ↓ [Score >= passingScore]
    │
    [Lesson Completed]
    ├── UPDATE lesson_progress SET
    │   ├── isCompleted = true
    │   ├── completedAt = NOW()
    │   ├── score = calculatedScore
    │
    [Update Enrollment Progress]
    ├── UPDATE enrollments SET
    │   ├── completedLessons = completedLessons + 1
    │   ├── progressPct = calculateProgressPct()
    │
    [Create Audit Log]
    └── INSERT audit_logs { action: 'QUIZ_COMPLETED', entityType: 'QUIZ_SUBMISSION', ... }

Query: Get Quiz Submission
    → SELECT lesson_progress.options FROM lesson_progress 
      WHERE enrollmentId = 'xxx' AND lessonId = 'xxx'
      Index used: (enrollmentId, lessonId)
```

### 5. Course Review & Rating Flow

```
LEARNER completes COURSE
    ↓
    [Enrollment.progressPct = 100]
    └── status = 'COMPLETED'
    
    [User Navigates to Reviews]
    ├── GET /courses/xxx/reviews (public)
    ├── SELECT reviews WHERE courseId = 'xxx' ORDER BY createdAt DESC
    │   Index used: (courseId, createdAt)
    │
    [Check if Already Reviewed]
    ├── SELECT * FROM reviews 
    │   WHERE courseId = 'xxx' AND learnerId = 'xxx'
    │   Unique constraint prevents duplicate!
    │
    [Submit Review]
    ├── INSERT reviews {
    │   ├── courseId, learnerId, instructorId,
    │   ├── rating (1-5), reviewText, tags
    │   ├── createdAt = NOW()
    │   └── Unique: (courseId, learnerId) ← Duplicate prevented
    │
    [Update Course Rating]
    ├── Calculate averageRating = AVG(rating) FROM reviews WHERE courseId = 'xxx'
    ├── UPDATE courses SET averageRating = newAverage
    │   Index efficiency: averageRating for sorting
    │
    [Create Audit Log]
    └── INSERT audit_logs { action: 'REVIEW_CREATED', entityType: 'REVIEW', ... }

Query: Course Reviews Leaderboard
    → SELECT * FROM courses 
      ORDER BY averageRating DESC, enrollmentCount DESC LIMIT 20
      Index used: (averageRating), (enrollmentCount)
```

### 6. Instructor Payout Flow

```
INSTRUCTOR Dashboard
    ↓
    [View Wallet Balance]
    ├── SELECT balance, totalEarned, totalWithdrawn 
    │   FROM wallets WHERE instructorId = 'xxx'
    │   Index used: (instructorId) - 1:1 relationship
    │
    [Request Withdrawal]
    ├── Validate: balance >= withdrawAmount AND balance >= 100,000 VNĐ (min)
    │
    [Create Payout Request]
    ├── INSERT payout_requests {
    │   ├── instructorId, amount, bankCode, accountNumber,
    │   ├── status = 'PENDING',
    │   ├── createdAt = NOW()
    │   └── requestId = 'PAYOUT_' + GUID
    │
    ↓ [Admin Reviews Payout]
    │
    [Admin Batch Processing]
    ├── SELECT * FROM payout_requests 
    │   WHERE status = 'PENDING' AND createdAt < NOW() - INTERVAL '1 day'
    │   Index used: (status, createdAt)
    │
    [Process Payout]
    ├── Call banking API (ACB, VCB, etc.)
    ├── Validate bankCode, accountNumber format
    ├── Send transfer (async)
    │
    ↓ [Banking API Confirms Transfer]
    │
    [Mark as Paid]
    ├── UPDATE payout_requests SET
    │   ├── status = 'PAID',
    │   ├── processedAt = NOW(),
    │   ├── transactionId = 'TXN_' + bankRefNo,
    │   ├── proofUrl = 's3://...'
    │
    [Update Wallet]
    ├── UPDATE wallets SET
    │   ├── balance = balance - amount
    │   ├── totalWithdrawn = totalWithdrawn + amount
    │   WHERE instructorId = 'xxx'
    │
    [Create Audit Log]
    └── INSERT audit_logs { action: 'PAYOUT_COMPLETED', entity: 'PAYOUT_REQUEST', ... }

Query: Instructor's Payout History
    → SELECT * FROM payout_requests 
      WHERE instructorId = 'xxx' ORDER BY createdAt DESC
      Index used: (instructorId, createdAt)

Query: Pending Payouts (Admin)
    → SELECT count(*) as pendingCount FROM payout_requests 
      WHERE status = 'PENDING'
      Index used: (status)
```

### 7. Audit Logging & Compliance Flow

```
SYSTEM (all operations)
    ↓
    [Log EVERY Change]
    ├── Before delete/update: capture oldValues
    ├── CREATE audit_logs {
    │   ├── action: 'CREATE'|'UPDATE'|'DELETE'|'VIEW'
    │   ├── entityType: 'USER'|'COURSE'|'ORDER'|...
    │   ├── entityId: specific record ID
    │   ├── userId: who made the change
    │   ├── changes: { before: {...}, after: {...} } JSON
    │   ├── ipAddress: from request
    │   ├── userAgent: browser info
    │   ├── timestamp: NOW()
    │   └── createdAt = NOW()
    │
    [Examples]
    ├── When instructor updates course title
    │   changes = { before: { title: "old" }, after: { title: "new" } }
    │
    ├── When learner completes lesson
    │   changes = { before: {}, after: { isCompleted: true, score: 95 } }
    │
    ├── When admin deletes a course
    │   changes = { before: {...fullCourse...}, after: {} }
    │
    └── When payment confirmed
        changes = { before: { status: 'PENDING' }, after: { status: 'PAID', paidAt: '2024-01-15T10:30:00Z' } }

Query: Compliance Audit Trail
    → SELECT * FROM audit_logs 
      WHERE entityType = 'ORDER' AND action IN ('CREATE', 'UPDATE') 
      ORDER BY createdAt DESC
      Index used: (entityType, action, createdAt)

Query: User Activity (Suspicious Behavior Detection)
    → SELECT count(*) FROM audit_logs 
      WHERE userId = 'xxx' AND action = 'DELETE' AND createdAt > NOW() - INTERVAL '1 hour'
```

## Index Performance Optimization Map

```
HOTTEST QUERIES (Most Frequent - Must Have Indices)
├─ Get learner's courses
│  └─ SELECT FROM enrollments WHERE learnerId = 'xxx'
│     Index: (learnerId) ✓
│
├─ Get published courses
│  └─ SELECT FROM courses WHERE status = 'PUBLISHED'
│     Index: (status) ✓
│
├─ Get lesson progress
│  └─ SELECT FROM lesson_progress WHERE enrollmentId = 'xxx' AND lessonId = 'xxx'
│     Index: (enrollmentId, lessonId) ✓
│
├─ Resume video (Fast lookup!)
│  └─ SELECT lastTimestamp FROM lesson_progress WHERE userId = 'xxx'
│     Index: (userId) ✓  ← Denormalized for speed
│
├─ Get user's orders
│  └─ SELECT FROM orders WHERE learnerId = 'xxx' ORDER BY createdAt DESC
│     Index: (learnerId, createdAt) ✓
│
└─ Dashboard: Recent reviews
   └─ SELECT FROM reviews WHERE courseId = 'xxx' ORDER BY createdAt DESC
      Index: (courseId, createdAt) ✓

WARM QUERIES (Frequently - Should Have)
├─ Filter courses by category
│  └─ Index: (categoryId, status) 
│
├─ Find instructor's courses
│  └─ Index: (instructorId, status)
│
├─ Get quiz questions
│  └─ Index: (quizId)
│
└─ List payout requests
   └─ Index: (status, createdAt)

COLD QUERIES (Periodically - Optional Indices)
├─ Historical analytics
│  └─ SELECT DATE(createdAt), count(*) FROM orders GROUP BY DATE(createdAt)
│
└─ Bulk operations
   └─ Full table scans acceptable for off-peak times
```

## Transactional Safety Guarantees

```
Atomic Transactions (All-or-Nothing)
├── Course Purchase:
│   BEGIN TRANSACTION
│   ├── UPDATE orders SET status = 'PAID', paidAt = NOW()
│   ├── INSERT enrollments {...}
│   ├── UPDATE wallets SET balance = ...
│   ├── INSERT audit_logs {...}
│   COMMIT or ROLLBACK (on any error)
│
├── Lesson Completion:
│   BEGIN TRANSACTION
│   ├── UPDATE lesson_progress SET isCompleted = true
│   ├── UPDATE enrollments SET progressPct = ...
│   ├── INSERT audit_logs {...}
│   COMMIT or ROLLBACK
│
└── Payout Processing:
    BEGIN TRANSACTION
    ├── UPDATE payout_requests SET status = 'PROCESSING'
    ├── Call banking API (external service)
    │   ├── IF failure: UPDATE status = 'FAILED', ROLLBACK
    │   └── IF success: continue
    ├── UPDATE wallets SET balance = balance - amount
    ├── UPDATE payout_requests SET status = 'PAID', transactionId = 'xxx'
    ├── INSERT audit_logs {...}
    COMMIT or ROLLBACK
```
