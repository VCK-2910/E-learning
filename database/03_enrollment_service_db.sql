-- =====================================================
-- ENROLLMENT SERVICE DATABASE
-- Database: enrollment_service_db
-- Purpose: Quản lý đăng ký khóa học, tiến độ học, đánh giá
-- =====================================================

CREATE DATABASE IF NOT EXISTS enrollment_service_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE enrollment_service_db;

-- =====================================================
-- TABLE: enrollments
-- Purpose: Ghi nhận học viên tham gia khóa học
-- =====================================================
CREATE TABLE enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    learner_id CHAR(36) NOT NULL COMMENT 'UUID từ User Service (không có FK)',
    course_id INT NOT NULL COMMENT 'ID từ Course Service (không có FK)',
    course_title VARCHAR(255) COMMENT 'Cache tên khóa học',
    instructor_id CHAR(36) COMMENT 'Cache instructor ID',
    progress_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT 'Tiến độ hoàn thành (%)',
    status ENUM('IN_PROGRESS', 'COMPLETED', 'DROPPED') NOT NULL DEFAULT 'IN_PROGRESS' COMMENT 'Trạng thái',
    enrolled_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày đăng ký',
    completed_at TIMESTAMP NULL COMMENT 'Ngày hoàn thành',
    last_access_at TIMESTAMP NULL COMMENT 'Lần truy cập gần nhất',
    certificate_issued BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã cấp chứng chỉ',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_learner_course (learner_id, course_id),
    INDEX idx_learner_id (learner_id),
    INDEX idx_course_id (course_id),
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_status (status),
    INDEX idx_enrolled_at (enrolled_at),
    INDEX idx_progress_pct (progress_pct)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng đăng ký khóa học';

-- =====================================================
-- TABLE: lesson_progress
-- Purpose: Theo dõi tiến độ từng bài học
-- =====================================================
CREATE TABLE lesson_progress (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL COMMENT 'FK tới enrollments',
    user_id CHAR(36) NOT NULL COMMENT 'Duplicate từ enrollment để query nhanh',
    lesson_id INT NOT NULL COMMENT 'ID từ Course Service (không có FK)',
    last_timestamp INT NOT NULL DEFAULT 0 COMMENT 'Thời gian dừng video (giây)',
    watch_duration INT NOT NULL DEFAULT 0 COMMENT 'Tổng thời gian đã xem (giây)',
    is_completed BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã xem > 90%',
    completed_at TIMESTAMP NULL COMMENT 'Thời điểm hoàn thành',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_enrollment_lesson (enrollment_id, lesson_id),
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_lesson_id (lesson_id),
    INDEX idx_is_completed (is_completed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng tiến độ bài học';

-- =====================================================
-- TABLE: quiz_attempts
-- Purpose: Lịch sử làm quiz
-- =====================================================
CREATE TABLE quiz_attempts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL COMMENT 'FK tới enrollments',
    user_id CHAR(36) NOT NULL COMMENT 'User ID để query',
    quiz_id INT NOT NULL COMMENT 'ID từ Course Service (không có FK)',
    lesson_id INT NOT NULL COMMENT 'Lesson ID chứa quiz',
    score DECIMAL(5,2) NOT NULL COMMENT 'Điểm số đạt được (%)',
    total_questions INT NOT NULL COMMENT 'Tổng số câu hỏi',
    correct_answers INT NOT NULL COMMENT 'Số câu trả lời đúng',
    answers JSON NOT NULL COMMENT 'Chi tiết câu trả lời: {"1": "A", "2": "B", ...}',
    passed BOOLEAN NOT NULL COMMENT 'Pass hay Fail',
    attempt_number INT NOT NULL DEFAULT 1 COMMENT 'Lần làm bài thứ mấy',
    time_spent INT COMMENT 'Thời gian làm bài (giây)',
    started_at TIMESTAMP NOT NULL COMMENT 'Thời điểm bắt đầu',
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm nộp bài',
    
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_quiz_id (quiz_id),
    INDEX idx_lesson_id (lesson_id),
    INDEX idx_passed (passed),
    INDEX idx_submitted_at (submitted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng lịch sử làm quiz';

-- =====================================================
-- TABLE: reviews
-- Purpose: Đánh giá khóa học
-- =====================================================
CREATE TABLE reviews (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'ID từ Course Service (không có FK)',
    learner_id CHAR(36) NOT NULL COMMENT 'UUID từ User Service (không có FK)',
    learner_name VARCHAR(100) COMMENT 'Cache tên học viên',
    learner_avatar VARCHAR(255) COMMENT 'Cache avatar học viên',
    enrollment_id INT NOT NULL COMMENT 'FK tới enrollments - đảm bảo đã mua',
    rating INT NOT NULL COMMENT 'Điểm đánh giá (1-5 sao)',
    comment TEXT COMMENT 'Nội dung nhận xét',
    is_published BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Admin có thể ẩn review spam',
    helpful_count INT NOT NULL DEFAULT 0 COMMENT 'Số người thấy hữu ích',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_learner_course (learner_id, course_id),
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id),
    INDEX idx_learner_id (learner_id),
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_rating (rating),
    INDEX idx_is_published (is_published),
    INDEX idx_created_at (created_at),
    
    CHECK (rating BETWEEN 1 AND 5)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng đánh giá khóa học';

-- =====================================================
-- TABLE: review_helpful
-- Purpose: Lưu vote "helpful" cho reviews
-- =====================================================
CREATE TABLE review_helpful (
    id INT AUTO_INCREMENT PRIMARY KEY,
    review_id INT NOT NULL COMMENT 'FK tới reviews',
    user_id CHAR(36) NOT NULL COMMENT 'User ID đã vote',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_review_user (review_id, user_id),
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    INDEX idx_review_id (review_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng vote review hữu ích';

-- =====================================================
-- TABLE: certificates
-- Purpose: Chứng chỉ hoàn thành khóa học
-- =====================================================
CREATE TABLE certificates (
    id CHAR(36) PRIMARY KEY COMMENT 'UUID làm mã chứng chỉ',
    enrollment_id INT NOT NULL UNIQUE COMMENT 'FK tới enrollments',
    user_id CHAR(36) NOT NULL COMMENT 'User ID',
    user_name VARCHAR(100) NOT NULL COMMENT 'Tên người nhận chứng chỉ',
    course_id INT NOT NULL COMMENT 'Course ID',
    course_title VARCHAR(255) NOT NULL COMMENT 'Tên khóa học',
    instructor_name VARCHAR(100) COMMENT 'Tên giảng viên',
    certificate_url VARCHAR(500) COMMENT 'URL file PDF chứng chỉ (S3)',
    issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày cấp',
    
    FOREIGN KEY (enrollment_id) REFERENCES enrollments(id) ON DELETE CASCADE,
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id),
    INDEX idx_issued_at (issued_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng chứng chỉ hoàn thành';

-- =====================================================
-- TABLE: notes
-- Purpose: Ghi chú trong bài học
-- =====================================================
CREATE TABLE notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36) NOT NULL COMMENT 'User ID',
    course_id INT NOT NULL COMMENT 'Course ID',
    lesson_id INT NOT NULL COMMENT 'Lesson ID',
    timestamp INT NOT NULL COMMENT 'Vị trí video (giây)',
    content TEXT NOT NULL COMMENT 'Nội dung ghi chú',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id),
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng ghi chú bài học';

-- =====================================================
-- TABLE: discussion_threads
-- Purpose: Diễn đàn thảo luận khóa học
-- =====================================================
CREATE TABLE discussion_threads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'Course ID',
    lesson_id INT COMMENT 'Lesson ID (NULL = thảo luận chung)',
    user_id CHAR(36) NOT NULL COMMENT 'User ID người tạo',
    user_name VARCHAR(100) COMMENT 'Cache tên user',
    user_avatar VARCHAR(255) COMMENT 'Cache avatar',
    title VARCHAR(255) NOT NULL COMMENT 'Tiêu đề thread',
    content TEXT NOT NULL COMMENT 'Nội dung',
    is_pinned BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Ghim thread',
    is_resolved BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã giải quyết',
    total_replies INT NOT NULL DEFAULT 0 COMMENT 'Số lượng reply',
    last_reply_at TIMESTAMP NULL COMMENT 'Thời điểm reply cuối',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_course_id (course_id),
    INDEX idx_lesson_id (lesson_id),
    INDEX idx_user_id (user_id),
    INDEX idx_is_pinned (is_pinned),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng thảo luận khóa học';

-- =====================================================
-- TABLE: discussion_replies
-- Purpose: Trả lời trong diễn đàn
-- =====================================================
CREATE TABLE discussion_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    thread_id INT NOT NULL COMMENT 'FK tới discussion_threads',
    user_id CHAR(36) NOT NULL COMMENT 'User ID người reply',
    user_name VARCHAR(100) COMMENT 'Cache tên user',
    user_avatar VARCHAR(255) COMMENT 'Cache avatar',
    user_role VARCHAR(20) COMMENT 'Cache role (INSTRUCTOR có badge)',
    content TEXT NOT NULL COMMENT 'Nội dung reply',
    is_instructor_reply BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Trả lời từ giảng viên',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (thread_id) REFERENCES discussion_threads(id) ON DELETE CASCADE,
    INDEX idx_thread_id (thread_id),
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng trả lời thảo luận';
