# E-Learning Platform - Database Schema (Microservices)

## Tổng quan

Hệ thống sử dụng **Microservices Architecture** với 4 services độc lập:

1. **User Service** - `user_service_db`
2. **Course Service** - `course_service_db`
3. **Enrollment Service** - `enrollment_service_db`
4. **Payment Service** - `payment_service_db`

Mỗi service có database riêng biệt, không sử dụng Foreign Key giữa các databases.

---

## Cài đặt (Installation)

### 1. Tạo tất cả databases

```bash
# Chạy lần lượt các file SQL
mysql -u root -p < 01_user_service_db.sql
mysql -u root -p < 02_course_service_db.sql
mysql -u root -p < 03_enrollment_service_db.sql
mysql -u root -p < 04_payment_service_db.sql
```

### 2. Hoặc import từng database riêng

```bash
# User Service
mysql -u root -p -e "CREATE DATABASE user_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p user_service_db < 01_user_service_db.sql

# Course Service
mysql -u root -p -e "CREATE DATABASE course_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p course_service_db < 02_course_service_db.sql

# Enrollment Service
mysql -u root -p -e "CREATE DATABASE enrollment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p enrollment_service_db < 03_enrollment_service_db.sql

# Payment Service
mysql -u root -p -e "CREATE DATABASE payment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p payment_service_db < 04_payment_service_db.sql
```

---

## Cấu trúc Databases

### 1. User Service Database (`user_service_db`)

**Chức năng**: Quản lý người dùng, xác thực, phân quyền

| Bảng | Mục đích |
|------|----------|
| `users` | Thông tin tài khoản người dùng |
| `user_sessions` | Quản lý phiên đăng nhập, JWT blacklist |
| `password_resets` | Token reset mật khẩu |
| `email_verifications` | Token xác thực email |

**Kết nối**: Port 3306 (hoặc custom)

---

### 2. Course Service Database (`course_service_db`)

**Chức năng**: Quản lý khóa học, nội dung LMS, quiz

| Bảng | Mục đích |
|------|----------|
| `categories` | Danh mục khóa học |
| `courses` | Thông tin khóa học |
| `chapters` | Chương học |
| `lessons` | Bài học (Video/Document/Quiz) |
| `quizzes` | Thông tin quiz |
| `quiz_questions` | Câu hỏi quiz |
| `course_requirements` | Yêu cầu trước khi học |
| `course_outcomes` | Kết quả đạt được |

**Cache từ User Service**:
- `courses.instructor_name`, `courses.instructor_avatar`

---

### 3. Enrollment Service Database (`enrollment_service_db`)

**Chức năng**: Quản lý đăng ký, tiến độ học, đánh giá

| Bảng | Mục đích |
|------|----------|
| `enrollments` | Đăng ký khóa học |
| `lesson_progress` | Tiến độ từng bài học |
| `quiz_attempts` | Lịch sử làm quiz |
| `reviews` | Đánh giá khóa học |
| `review_helpful` | Vote review hữu ích |
| `certificates` | Chứng chỉ hoàn thành |
| `notes` | Ghi chú bài học |
| `discussion_threads` | Diễn đàn thảo luận |
| `discussion_replies` | Trả lời thảo luận |

**Cache từ các services khác**:
- `enrollments.course_title`, `enrollments.instructor_id`
- `reviews.learner_name`, `reviews.learner_avatar`

---

### 4. Payment Service Database (`payment_service_db`)

**Chức năng**: Quản lý đơn hàng, thanh toán, ví, payout

| Bảng | Mục đích |
|------|----------|
| `orders` | Đơn hàng mua khóa học |
| `wallets` | Ví điện tử giảng viên |
| `wallet_transactions` | Lịch sử giao dịch ví |
| `payout_requests` | Yêu cầu rút tiền |
| `discount_codes` | Mã giảm giá |
| `discount_usage` | Lịch sử dùng mã |
| `refund_requests` | Yêu cầu hoàn tiền |
| `payment_webhooks` | Log webhook từ payment gateway |

**Cache từ các services khác**:
- `orders.learner_email`, `orders.course_title`, `orders.instructor_id`
- `wallets.instructor_name`, `wallets.instructor_email`

---

## Nguyên tắc Microservices

### 1. Database per Service
- Mỗi service sở hữu database riêng
- **KHÔNG** sử dụng Foreign Key giữa các databases
- Sử dụng `user_id`, `course_id` như reference fields (không có constraint)

### 2. Data Denormalization (Cache)
Để giảm API calls giữa các services, cache những thông tin cần thiết:

```sql
-- Course Service cache thông tin instructor
courses.instructor_name VARCHAR(100)
courses.instructor_avatar VARCHAR(255)

-- Enrollment Service cache tên khóa học
enrollments.course_title VARCHAR(255)

-- Payment Service cache thông tin đầy đủ
orders.learner_email VARCHAR(255)
orders.course_title VARCHAR(255)
```

### 3. Event-Driven Sync
Khi data thay đổi ở service gốc, publish event để các service khác update cache:

**Ví dụ**: User thay đổi tên
1. User Service update `users.full_name`
2. Publish event `UserProfileUpdated(user_id, full_name, avatar_url)`
3. Course Service nhận event → Update `courses.instructor_name`
4. Enrollment Service nhận event → Update `reviews.learner_name`

### 4. API Communication
Services giao tiếp qua:
- **REST API** (synchronous): Đọc dữ liệu real-time
- **Message Queue** (asynchronous): Sync dữ liệu, background jobs

---

## Indexes Strategy

### 1. Primary Keys
- User Service: UUID cho `users.id` (tránh xung đột khi scale)
- Các service khác: INT AUTO_INCREMENT (đơn giản, hiệu quả)

### 2. Foreign Keys
- Chỉ tạo FK **nội bộ service** (VD: `lessons.chapter_id` → `chapters.id`)
- **KHÔNG** tạo FK giữa services

### 3. Indexes quan trọng
```sql
-- Tìm kiếm theo email
INDEX idx_email (email)

-- Lọc theo trạng thái
INDEX idx_status (status)

-- Sắp xếp theo ngày
INDEX idx_created_at (created_at)

-- Full-text search
FULLTEXT idx_fulltext_search (title, description)

-- Composite index cho queries phức tạp
INDEX idx_learner_course (learner_id, course_id)
```

---

## Backup & Maintenance

### 1. Daily Backup
```bash
#!/bin/bash
# Backup script
DATE=$(date +%Y%m%d_%H%M%S)

mysqldump -u root -p user_service_db > backup/user_service_db_$DATE.sql
mysqldump -u root -p course_service_db > backup/course_service_db_$DATE.sql
mysqldump -u root -p enrollment_service_db > backup/enrollment_service_db_$DATE.sql
mysqldump -u root -p payment_service_db > backup/payment_service_db_$DATE.sql

# Upload to S3
aws s3 cp backup/ s3://elearning-db-backups/ --recursive
```

### 2. Table Optimization
```sql
-- Chạy hàng tuần
OPTIMIZE TABLE users;
OPTIMIZE TABLE courses;
OPTIMIZE TABLE enrollments;
OPTIMIZE TABLE orders;
```

### 3. Index Analysis
```sql
-- Kiểm tra indexes không dùng
SELECT * FROM sys.schema_unused_indexes;

-- Kiểm tra queries chậm
SELECT * FROM sys.statements_with_full_table_scans;
```

---

## Connection Pooling (Prisma recommended)

```typescript
// apps/api/src/database/prisma-user.service.ts
import { PrismaClient } from '@prisma/client-user'

const prismaUser = new PrismaClient({
  datasources: {
    db: {
      url: process.env.USER_SERVICE_DB_URL
    }
  }
})

// apps/api/src/database/prisma-course.service.ts
const prismaCourse = new PrismaClient({
  datasources: {
    db: {
      url: process.env.COURSE_SERVICE_DB_URL
    }
  }
})
```

---

## Environment Variables

```bash
# .env
USER_SERVICE_DB_URL="mysql://root:password@localhost:3306/user_service_db"
COURSE_SERVICE_DB_URL="mysql://root:password@localhost:3307/course_service_db"
ENROLLMENT_SERVICE_DB_URL="mysql://root:password@localhost:3308/enrollment_service_db"
PAYMENT_SERVICE_DB_URL="mysql://root:password@localhost:3309/payment_service_db"
```

---

## Migration Strategy

### Phase 1: MVP (Monolithic)
Ban đầu có thể dùng 1 database chung để develop nhanh.

### Phase 2: Split to Microservices
Khi đã ổn định, tách database:
1. Export data từ monolithic DB
2. Import vào các service DBs
3. Update application code để connect đúng DB
4. Deploy từng service riêng

---

## Performance Tips

1. **Use Connection Pooling**: Max 20-50 connections per service
2. **Enable Query Cache**: `query_cache_size = 64M`
3. **Optimize JSON columns**: Index trên JSON fields nếu query nhiều
4. **Partition large tables**: Partition theo tháng cho `orders`, `wallet_transactions`
5. **Read Replicas**: Setup 1 Master + 2 Replicas cho read-heavy queries

---

## Monitoring

### 1. Database Metrics cần theo dõi
- Connection count
- Query response time
- Slow query log
- Disk space usage
- Replication lag (nếu có)

### 2. Tools
- **Prometheus + Grafana**: Metrics visualization
- **Percona Monitoring**: MySQL-specific monitoring
- **AWS CloudWatch**: Nếu dùng RDS

---

## Security Checklist

- ✅ Sử dụng strong passwords
- ✅ Restrict database access (chỉ cho backend services)
- ✅ Enable SSL/TLS connections
- ✅ Regular security updates
- ✅ Backup encryption
- ✅ Audit logging enabled
- ✅ Least privilege principle (user chỉ có quyền cần thiết)

---

## Liên hệ & Support

Nếu có thắc mắc về database schema, liên hệ:
- Backend Team Lead
- Database Administrator
- DevOps Team
