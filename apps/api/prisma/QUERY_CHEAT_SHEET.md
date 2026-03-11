# Database Query Cheat Sheet

Common SQL queries used throughout the platform, organized by feature area.

## Authentication & User Management

### Get User Profile with Full Data
```sql
SELECT 
  u.id, u.email, u.firstName, u.lastName, u.avatar, u.bio,
  u.role, u.status, u.createdAt,
  CASE 
    WHEN u.role = 'INSTRUCTOR' THEN w.balance
    ELSE NULL
  END as walletBalance
FROM users u
LEFT JOIN wallets w ON u.id = w.instructorId
WHERE u.id = $1 AND u.status = 'ACTIVE';
```

### Find User by Email (Login)
```sql
SELECT u.id, u.email, u.password, u.role, u.status
FROM users u
WHERE u.email = $1 AND u.status IN ('ACTIVE', 'INACTIVE');
```

### Count Active Users by Role
```sql
SELECT role, COUNT(*) as count
FROM users
WHERE status = 'ACTIVE'
GROUP BY role;
```

---

## Course Management

### Get Instructor's Published Courses with Stats
```sql
SELECT 
  c.id, c.title, c.description, c.price,
  c.instructorId, c.categoryId, c.status,
  c.publishedAt, c.averageRating,
  COUNT(DISTINCT e.id) as enrollmentCount,
  COUNT(DISTINCT r.id) as reviewCount,
  COALESCE(AVG(r.rating), 0) as avgRating
FROM courses c
LEFT JOIN enrollments e ON c.id = e.courseId
LEFT JOIN reviews r ON c.id = r.courseId
WHERE c.instructorId = $1 
  AND c.status = 'PUBLISHED'
GROUP BY c.id
ORDER BY c.publishedAt DESC;

-- Index used: (instructorId, status)
```

### Get Trending Courses (Last 30 Days)
```sql
SELECT 
  c.id, c.title, c.price, c.averageRating,
  COUNT(o.id) as purchaseCount
FROM courses c
LEFT JOIN orders o ON c.id = o.courseId AND o.status = 'PAID'
WHERE c.status = 'PUBLISHED' 
  AND c.publishedAt <= NOW()
  AND (o.createdAt >= NOW() - INTERVAL '30 days' OR o.id IS NULL)
GROUP BY c.id
HAVING COUNT(o.id) > 0
ORDER BY purchaseCount DESC, c.averageRating DESC
LIMIT 20;

-- Index used: (status, publishedAt), (courseId, status)
```

### Get Course Curriculum (Chapters + Lessons)
```sql
SELECT 
  c.id as chapterId, c.title as chapterTitle, c.orderIndex,
  l.id as lessonId, l.title as lessonTitle, l.type, 
  l.contentUrl, l.duration, l.orderIndex as lessonOrder,
  CASE WHEN l.type = 'QUIZ' THEN q.id ELSE NULL END as quizId
FROM chapters c
LEFT JOIN lessons l ON c.id = l.chapterId
LEFT JOIN quizzes q ON l.id = q.lessonId
WHERE c.courseId = $1
ORDER BY c.orderIndex, l.orderIndex;

-- Index used: (courseId), (chapterId), (lessonId)
```

### Get Course with Category (Catalog View)
```sql
SELECT 
  c.id, c.title, c.description, c.price,
  c.thumbnail, c.averageRating,
  cat.id as categoryId, cat.name as categoryName,
  u.id as instructorId, u.firstName, u.lastName, u.avatar
FROM courses c
INNER JOIN categories cat ON c.categoryId = cat.id
INNER JOIN users u ON c.instructorId = u.id
WHERE c.status = 'PUBLISHED' 
  AND c.publishedAt <= NOW()
  AND cat.id = $1
ORDER BY c.averageRating DESC, c.publishedAt DESC
LIMIT 20;

-- Index used: (categoryId, status)
```

---

## Learning & Enrollments

### Get Learner's Active Enrollments
```sql
SELECT 
  e.id, e.courseId, e.learnerId, e.status,
  e.enrolledAt, e.completedLessons, e.progressPct,
  c.title, c.thumbnail, c.price,
  u.firstName as instructorName, u.avatar as instructorAvatar,
  COUNT(l.id) as totalLessons
FROM enrollments e
INNER JOIN courses c ON e.courseId = c.id
INNER JOIN users u ON c.instructorId = u.id
LEFT JOIN lessons l ON c.id = l.courseId -- Rough lesson count (better: pre-calc in courses)
WHERE e.learnerId = $1 AND e.status IN ('IN_PROGRESS', 'COMPLETED')
GROUP BY e.id, c.id, u.id
ORDER BY 
  CASE WHEN e.status = 'IN_PROGRESS' THEN 0 ELSE 1 END,
  e.enrolledAt DESC;

-- Index used: (learnerId, status)
```

### Get Learner's Progress in Course
```sql
SELECT 
  c.id as courseId, c.title,
  e.id as enrollmentId, e.progressPct, e.completedLessons,
  COUNT(l.id) as totalLessons,
  COUNT(lp.id) as completedLessonsCount,
  e.lastViewedLessonId,
  lp2.lastTimestamp as resumeTimestamp,
  c.totalDuration
FROM enrollments e
INNER JOIN courses c ON e.courseId = c.id
LEFT JOIN lessons l ON c.id = l.courseId
LEFT JOIN lesson_progress lp ON e.id = lp.enrollmentId AND lp.isCompleted = true
LEFT JOIN lesson_progress lp2 ON e.id = lp2.enrollmentId AND lp2.lessonId = e.lastViewedLessonId
WHERE e.learnerId = $1 AND e.courseId = $2
GROUP BY e.id, c.id, lp2.id;

-- Index used: (learnerId, courseId)
```

### Check Candle Watch Lesson (Validation)
```sql
SELECT EXISTS (
  SELECT 1 FROM enrollments e
  INNER JOIN courses c ON e.courseId = c.id
  INNER JOIN chapters ch ON c.id = ch.courseId
  INNER JOIN lessons l ON ch.id = l.chapterId
  WHERE e.learnerId = $1 
    AND l.id = $2
    AND e.status IN ('IN_PROGRESS', 'COMPLETED')
) as canWatch;

-- Index used: (learnerId), (lessonId)
```

### Get Lesson with Quiz Details
```sql
SELECT 
  l.id, l.title, l.type, l.contentUrl, l.duration,
  q.id as quizId, q.title as quizTitle, q.timeLimit, q.passingScore,
  COUNT(qq.id) as questionCount
FROM lessons l
LEFT JOIN quizzes q ON l.id = q.lessonId
LEFT JOIN quiz_questions qq ON q.id = qq.quizId
WHERE l.id = $1
GROUP BY l.id, q.id;

-- Index used: (id), (lessonId)
```

### Update Video Resume Position (Very Frequent Query!)
```sql
UPDATE lesson_progress
SET 
  lastTimestamp = $1,
  watchedDuration = watchedDuration + $2,
  updatedAt = NOW()
WHERE enrollmentId = $3 
  AND lessonId = $4
RETURNING id, watchedDuration;

-- Index used: (enrollmentId, lessonId) - CRITICAL FOR PERFORMANCE
-- ~10 calls per video play minute = 600+ QPS at peak
```

### Mark Lesson Complete
```sql
UPDATE lesson_progress
SET 
  isCompleted = true,
  completedAt = NOW(),
  score = $1,
  updatedAt = NOW()
WHERE enrollmentId = $2 AND lessonId = $3
RETURNING id;

-- Follow with enrollment progress update:
UPDATE enrollments
SET 
  completedLessons = completedLessons + 1,
  progressPct = ROUND(
    (completedLessons + 1.0) / (
      SELECT COUNT(*) FROM lessons l
      INNER JOIN chapters ch ON l.chapterId = ch.id
      WHERE ch.courseId = $courseId
    ) * 100, 2
  )
WHERE id = $1;
```

---

## Assessments & Quizzes

### Get Quiz with All Questions for Display
```sql
SELECT 
  q.id, q.title, q.timeLimit, q.passingScore, q.lessonId,
  qq.id as questionId, qq.questionText, qq.explanation,
  qq.options, qq.correctAnswer, qq.orderIndex
FROM quizzes q
INNER JOIN quiz_questions qq ON q.id = qq.quizId
WHERE q.id = $1
ORDER BY qq.orderIndex;

-- Index used: (id), (quizId)
```

### Save Quiz Submission
```sql
UPDATE lesson_progress
SET 
  options = $1, -- JSON: { "q1": "answer", "q2": "answer" }
  isCompleted = true,
  completedAt = NOW()
WHERE enrollmentId = $2 AND lessonId = $3
RETURNING id, options;
```

### Calculate Quiz Score
```sql
SELECT 
  COUNT(CASE WHEN qq.correctAnswer ->> $1::text = lp.options ->> $1::text 
    THEN 1 END)::float / COUNT(*)::float * 100 as score
FROM quiz_questions qq
LEFT JOIN lesson_progress lp ON qt.quizId = $2
WHERE qq.quizId = $2 AND lp.enrollmentId = $3;

-- Better approach: Calculate in application code for security!
```

---

## Reviews & Ratings

### Get Course Reviews with User Info
```sql
SELECT 
  r.id, r.rating, r.reviewText, r.createdAt,
  u.id as userId, u.firstName, u.lastName, u.avatar
FROM reviews r
INNER JOIN users u ON r.learnerId = u.id
WHERE r.courseId = $1 AND r.deletedAt IS NULL
ORDER BY 
  CASE WHEN r.rating = 5 THEN 0
       WHEN r.rating = 4 THEN 1
       WHEN r.rating = 3 THEN 2
       ELSE 3
  END,
  r.createdAt DESC
LIMIT 50;

-- Index used: (courseId, createdAt)
```

### Get Course Rating Stats
```sql
SELECT 
  COUNT(*) as totalReviews,
  COALESCE(AVG(rating), 0) as avgRating,
  ROUND(COALESCE(AVG(rating), 0), 1) as displayRating,
  COUNT(CASE WHEN rating = 5 THEN 1 END) as fiveStars,
  COUNT(CASE WHEN rating = 4 THEN 1 END) as fourStars,
  COUNT(CASE WHEN rating = 3 THEN 1 END) as threeStars,
  COUNT(CASE WHEN rating = 2 THEN 1 END) as twoStars,
  COUNT(CASE WHEN rating = 1 THEN 1 END) as oneStar
FROM reviews
WHERE courseId = $1 AND deletedAt IS NULL;
```

### Check if Learner Can Review (Already Complete Course)
```sql
SELECT EXISTS (
  SELECT 1 FROM enrollments e
  WHERE e.learnerId = $1 
    AND e.courseId = $2 
    AND e.status = 'COMPLETED'
) as canReview,
EXISTS (
  SELECT 1 FROM reviews r
  WHERE r.learnerId = $1 
    AND r.courseId = $2
) as alreadyReviewed;
```

---

## Orders & Payments

### Create Order (Pre-Payment)
```sql
INSERT INTO orders (learnerId, courseId, amount, status, transactionId)
VALUES ($1, $2, (SELECT price FROM courses WHERE id = $2), 'PENDING', $3)
RETURNING id, transactionId, amount;
```

### Update Order to Paid
```sql
UPDATE orders
SET 
  status = 'PAID',
  paidAt = NOW(),
  paymentMethod = $1
WHERE id = $2 AND status = 'PENDING'
RETURNING id, learnerId, courseId, amount;

-- Must verify idempotency: check status = 'PENDING' before update
```

### Get Learner's Purchase History
```sql
SELECT 
  o.id, o.courseId, o.amount, o.status, o.createdAt, o.paidAt,
  c.title, c.thumbnail,
  u.firstName as instructorName
FROM orders o
INNER JOIN courses c ON o.courseId = c.id
INNER JOIN users u ON c.instructorId = u.id
WHERE o.learnerId = $1 AND o.status = 'PAID'
ORDER BY o.paidAt DESC;

-- Index used: (learnerId, status, createdAt)
```

### Get Platform Revenue (Admin Dashboard)
```sql
SELECT 
  DATE(o.paidAt) as date,
  COUNT(*) as orderCount,
  SUM(o.amount) as totalAmount,
  COUNT(DISTINCT o.learnerId) as uniqueLearners
FROM orders o
WHERE o.status = 'PAID' AND o.paidAt >= NOW() - INTERVAL '30 days'
GROUP BY DATE(o.paidAt)
ORDER BY date DESC;

-- Consider materialized view for performance!
```

---

## Wallets & Payouts

### Get Instructor Wallet
```sql
SELECT 
  w.id, w.instructorId, w.balance, w.totalEarned, w.totalWithdrawn,
  u.email, u.firstName, u.lastName
FROM wallets w
INNER JOIN users u ON w.instructorId = u.id
WHERE w.instructorId = $1;

-- Index used: (instructorId)
```

### Update Wallet (On Successful Purchase)
```sql
-- Deduct platform fee: typically 10-30%
-- For example: Course price 100k, 20% fee = 80k to instructor

UPDATE wallets
SET 
  balance = balance + $1,
  totalEarned = totalEarned + $1,
  updatedAt = NOW()
WHERE instructorId = $2
RETURNING balance, totalEarned;

-- Use transaction to ensure atomicity!
```

### Create Payout Request
```sql
INSERT INTO payout_requests (
  instructorId, amount, bankCode, accountNumber, 
  accountHolder, status
)
VALUES ($1, $2, $3, $4, $5, 'PENDING')
RETURNING id, status, createdAt;

-- Validation before INSERT:
-- - Check balance >= amount
-- - Check amount >= MIN_PAYOUT (100,000 VNĐ)
-- - Check bankCode is valid (ACB, VCB, MB, etc.)
```

### Get Pending Payouts (Admin)
```sql
SELECT 
  pr.id, pr.amount, pr.accountHolder, pr.createdAt,
  u.email, u.firstName, u.lastName,
  w.balance
FROM payout_requests pr
INNER JOIN users u ON pr.instructorId = u.id
LEFT JOIN wallets w ON u.id = w.instructorId
WHERE pr.status = 'PENDING'
ORDER BY pr.createdAt ASC;

-- Index used: (status, createdAt)
-- Limit batch processing: LIMIT 50 per run
```

### Mark Payout Processed
```sql
UPDATE payout_requests
SET 
  status = 'PAID',
  processedAt = NOW(),
  transactionId = $1, -- Bank reference number
  proofUrl = $2       -- S3 URL to bank confirmation
WHERE id = $3 AND status = 'PENDING'
RETURNING id;

-- In transaction with wallet update:
UPDATE wallets
SET balance = balance - $1 -- Deduct from balance
WHERE instructorId = $2;
```

---

## Audit & Compliance

### Log Action (Called from App Layer)
```sql
INSERT INTO audit_logs (
  action, entityType, entityId, userId,
  changes, ipAddress, userAgent
)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING id;

-- Example changes JSON:
-- { 
--   "before": { "status": "DRAFT" }, 
--   "after": { "status": "PUBLISHED", "publishedAt": "2024-01-15" }
-- }
```

### Find Recent Changes to Entity
```sql
SELECT 
  al.id, al.action, al.changes,
  al.userId, al.createdAt,
  u.email, u.firstName
FROM audit_logs al
LEFT JOIN users u ON al.userId = u.id
WHERE al.entityType = $1 AND al.entityId = $2
ORDER BY al.createdAt DESC
LIMIT 100;

-- Index used: (entityType, entityId, createdAt)
```

### User Activity Report (Suspicious Behavior)
```sql
SELECT 
  userId, COUNT(*) as actionCount,
  COUNT(CASE WHEN action = 'DELETE' THEN 1 END) as deleteCount,
  MAX(createdAt) as lastAction
FROM audit_logs
WHERE createdAt >= NOW() - INTERVAL '1 hour'
GROUP BY userId
HAVING COUNT(*) > 100 OR COUNT(CASE WHEN action = 'DELETE' THEN 1 END) > 5;

-- Index used: (createdAt)
```

---

## Performance Optimization Tips

### Use Explain Analyze (Before & After)
```sql
EXPLAIN ANALYZE
SELECT * FROM enrollments 
WHERE learnerId = 'user-123' AND status = 'IN_PROGRESS';

-- Should show "Index Scan" not "Seq Scan"
-- If Seq Scan, create the index:
CREATE INDEX idx_enrollments_learnerId_status 
ON enrollments(learnerId, status);
```

### Check Missing Indices
```sql
SELECT 
  TABLE_NAME, 
  COLUMN_NAME, 
  INDEX_NAME, 
  SEQ_IN_INDEX
FROM information_schema.STATISTICS
WHERE TABLE_SCHEMA = 'elearning_db'
ORDER BY TABLE_NAME, INDEX_NAME;
```

### Monitor Slow Queries
```sql
-- MySQL slow query log configuration (in my.cnf or runtime):
-- SET GLOBAL slow_query_log = 'ON';
-- SET GLOBAL long_query_time = 1;  -- Log queries > 1 second

-- Check slow queries:
SELECT * FROM mysql.slow_log 
ORDER BY query_time DESC
LIMIT 10;
```

### Optimize Tables (Maintenance)
```sql
-- After bulk operations, optimize table fragmentation:
OPTIMIZE TABLE users, courses, enrollments, orders, audit_logs;

-- Check table size:
SELECT 
  TABLE_NAME,
  ROUND(((data_length + index_length) / 1024 / 1024), 2) as size_mb
FROM information_schema.TABLES
WHERE TABLE_SCHEMA = 'elearning_db'
ORDER BY (data_length + index_length) DESC;
```

---

## Common Joins Cheat Sheet

### Get Everything for Learner Dashboard
```sql
SELECT 
  e.id as enrollmentId, e.progressPct,
  c.id as courseId, c.title, c.thumbnail,
  u.firstName as instructorName,
  MAX(lp.updatedAt) as lastLessonViewedAt
FROM enrollments e
INNER JOIN courses c ON e.courseId = c.id
INNER JOIN users u ON c.instructorId = u.id
LEFT JOIN lesson_progress lp ON e.id = lp.enrollmentId
WHERE e.learnerId = $1 AND e.status = 'IN_PROGRESS'
GROUP BY e.id, c.id, u.id
ORDER BY lp.updatedAt DESC;
```

### Get Instructor Dashboard Stats
```sql
SELECT 
  u.id, u.email, u.firstName,
  w.balance, w.totalEarned,
  COUNT(DISTINCT c.id) as courseCount,
  COUNT(DISTINCT e.id) as studentCount,
  SUM(CASE WHEN o.status = 'PAID' THEN o.amount ELSE 0 END) as totalRevenue,
  COUNT(DISTINCT pr.id) as pendingPayouts
FROM users u
LEFT JOIN wallets w ON u.id = w.instructorId
LEFT JOIN courses c ON u.id = c.instructorId AND c.status = 'PUBLISHED'
LEFT JOIN enrollments e ON c.id = e.courseId
LEFT JOIN orders o ON c.id = o.courseId
LEFT JOIN payout_requests pr ON u.id = pr.instructorId AND pr.status = 'PENDING'
WHERE u.id = $1 AND u.role = 'INSTRUCTOR'
GROUP BY u.id, w.id;
```
