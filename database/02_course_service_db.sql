-- =====================================================
-- COURSE SERVICE DATABASE
-- Database: course_service_db
-- Purpose: Quản lý khóa học, nội dung LMS, quiz
-- =====================================================

CREATE DATABASE IF NOT EXISTS course_service_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE course_service_db;

-- =====================================================
-- TABLE: categories
-- Purpose: Danh mục khóa học
-- =====================================================
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE COMMENT 'Tên danh mục',
    slug VARCHAR(100) NOT NULL UNIQUE COMMENT 'URL-friendly slug',
    description TEXT COMMENT 'Mô tả danh mục',
    icon VARCHAR(100) COMMENT 'Icon class name (Material Icons)',
    is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Hiển thị hay ẩn',
    display_order INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự hiển thị',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_is_active (is_active),
    INDEX idx_display_order (display_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng danh mục khóa học';

-- =====================================================
-- TABLE: courses
-- Purpose: Thông tin tổng quan khóa học
-- =====================================================
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    instructor_id CHAR(36) NOT NULL COMMENT 'UUID từ User Service (không có FK)',
    instructor_name VARCHAR(100) COMMENT 'Cache tên giảng viên',
    instructor_avatar VARCHAR(255) COMMENT 'Cache avatar giảng viên',
    category_id INT NOT NULL COMMENT 'FK tới categories',
    title VARCHAR(255) NOT NULL COMMENT 'Tên khóa học',
    slug VARCHAR(255) NOT NULL UNIQUE COMMENT 'URL slug',
    description TEXT COMMENT 'Mô tả chi tiết',
    thumbnail_url VARCHAR(255) COMMENT 'URL ảnh bìa (S3/CDN)',
    trailer_url VARCHAR(500) COMMENT 'URL video giới thiệu',
    price DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Giá bán (VNĐ)',
    discount_price DECIMAL(12,2) COMMENT 'Giá sau giảm',
    language VARCHAR(50) DEFAULT 'vi' COMMENT 'Ngôn ngữ khóa học',
    level ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL_LEVELS') DEFAULT 'ALL_LEVELS' COMMENT 'Trình độ',
    status ENUM('DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED', 'ARCHIVED') NOT NULL DEFAULT 'DRAFT' COMMENT 'Trạng thái',
    published_at TIMESTAMP NULL COMMENT 'Ngày xuất bản',
    reject_reason TEXT COMMENT 'Lý do Admin từ chối',
    total_duration INT DEFAULT 0 COMMENT 'Tổng thời lượng video (giây)',
    total_lessons INT DEFAULT 0 COMMENT 'Tổng số bài học',
    total_students INT DEFAULT 0 COMMENT 'Tổng số học viên (sync từ Enrollment Service)',
    avg_rating DECIMAL(3,2) DEFAULT 0.00 COMMENT 'Điểm trung bình (1-5)',
    total_reviews INT DEFAULT 0 COMMENT 'Tổng số đánh giá',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_category_id (category_id),
    INDEX idx_slug (slug),
    INDEX idx_status (status),
    INDEX idx_price (price),
    INDEX idx_published_at (published_at),
    INDEX idx_avg_rating (avg_rating),
    FULLTEXT idx_fulltext_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng thông tin khóa học';

-- =====================================================
-- TABLE: course_review_queue
-- Purpose: Hàng đợi kiểm duyệt khóa học (tách riêng khỏi courses)
-- =====================================================
CREATE TABLE course_review_queue (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'FK tới courses',
    queue_status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING' COMMENT 'Trạng thái xử lý queue',
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm vào hàng đợi',
    processed_at TIMESTAMP NULL COMMENT 'Thời điểm được xử lý',
    processed_by CHAR(36) NULL COMMENT 'Admin ID xử lý',
    reject_reason TEXT COMMENT 'Lý do từ chối',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY uk_course_id (course_id),
    INDEX idx_queue_status (queue_status),
    INDEX idx_submitted_at (submitted_at),
    INDEX idx_processed_by (processed_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng hàng đợi kiểm duyệt khóa học';

-- =====================================================
-- TABLE: chapters
-- Purpose: Chương học
-- =====================================================
CREATE TABLE chapters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'FK tới courses',
    title VARCHAR(255) NOT NULL COMMENT 'Tên chương',
    description TEXT COMMENT 'Mô tả chương',
    order_index INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự sắp xếp',
    is_published BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Ẩn/hiện chương',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id),
    INDEX idx_order_index (order_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng chương học';

-- =====================================================
-- TABLE: lessons
-- Purpose: Bài học (Video/Document/Quiz)
-- =====================================================
CREATE TABLE lessons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chapter_id INT NOT NULL COMMENT 'FK tới chapters',
    title VARCHAR(255) NOT NULL COMMENT 'Tên bài học',
    type ENUM('VIDEO', 'DOCUMENT', 'QUIZ', 'READING', 'ASSIGNMENT') NOT NULL DEFAULT 'VIDEO' COMMENT 'Loại bài học',
    content_url VARCHAR(500) COMMENT 'URL video HLS/MP4 hoặc PDF (S3/CloudFront)',
    content TEXT COMMENT 'Nội dung text (cho READING type)',
    duration INT DEFAULT 0 COMMENT 'Thời lượng video (giây)',
    order_index INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự sắp xếp',
    is_preview BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Xem trước miễn phí',
    is_published BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Ẩn/hiện bài học',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
    INDEX idx_chapter_id (chapter_id),
    INDEX idx_type (type),
    INDEX idx_order_index (order_index),
    INDEX idx_is_preview (is_preview)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng bài học';

-- =====================================================
-- TABLE: quizzes
-- Purpose: Thông tin quiz
-- =====================================================
CREATE TABLE quizzes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    lesson_id INT NOT NULL UNIQUE COMMENT 'FK tới lessons (1-1)',
    title VARCHAR(255) NOT NULL COMMENT 'Tên quiz',
    description TEXT COMMENT 'Mô tả/hướng dẫn',
    passing_score INT NOT NULL DEFAULT 70 COMMENT 'Điểm tối thiểu để pass (%)',
    time_limit INT COMMENT 'Thời gian làm bài (phút), NULL = không giới hạn',
    max_attempts INT DEFAULT 3 COMMENT 'Số lần làm tối đa, NULL = không giới hạn',
    shuffle_questions BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Trộn thứ tự câu hỏi',
    show_correct_answers BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Hiển thị đáp án đúng sau submit',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE,
    INDEX idx_lesson_id (lesson_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng thông tin quiz';

-- =====================================================
-- TABLE: quiz_questions
-- Purpose: Câu hỏi quiz
-- =====================================================
CREATE TABLE quiz_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    quiz_id INT NOT NULL COMMENT 'FK tới quizzes',
    question_text TEXT NOT NULL COMMENT 'Nội dung câu hỏi',
    question_type ENUM('SINGLE_CHOICE', 'MULTIPLE_CHOICE', 'TRUE_FALSE') NOT NULL DEFAULT 'SINGLE_CHOICE' COMMENT 'Loại câu hỏi',
    options JSON NOT NULL COMMENT 'Các đáp án: {"A": "...", "B": "...", "C": "...", "D": "..."}',
    correct_option VARCHAR(10) NOT NULL COMMENT 'Đáp án đúng: "A" hoặc "A,C"',
    explanation TEXT COMMENT 'Giải thích đáp án',
    points INT NOT NULL DEFAULT 1 COMMENT 'Điểm số câu hỏi',
    order_index INT NOT NULL DEFAULT 0 COMMENT 'Thứ tự câu hỏi',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_quiz_id (quiz_id),
    INDEX idx_order_index (order_index)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng câu hỏi quiz';

-- =====================================================
-- TABLE: course_requirements
-- Purpose: Yêu cầu trước khi học khóa học
-- =====================================================
CREATE TABLE course_requirements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'FK tới courses',
    requirement TEXT NOT NULL COMMENT 'Yêu cầu',
    order_index INT NOT NULL DEFAULT 0,
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng yêu cầu khóa học';

-- =====================================================
-- TABLE: course_outcomes
-- Purpose: Kết quả đạt được sau khi hoàn thành khóa học
-- =====================================================
CREATE TABLE course_outcomes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    course_id INT NOT NULL COMMENT 'FK tới courses',
    outcome TEXT NOT NULL COMMENT 'Kết quả học được',
    order_index INT NOT NULL DEFAULT 0,
    
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_course_id (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng kết quả học tập';

-- =====================================================
-- SAMPLE DATA
-- =====================================================
INSERT INTO categories (name, slug, description, icon, display_order) VALUES
('Lập trình', 'programming', 'Khóa học về các ngôn ngữ lập trình và web development', 'code', 1),
('Thiết kế', 'design', 'UI/UX Design, Graphic Design, và Web Design', 'palette', 2),
('Kinh doanh', 'business', 'Marketing, Sales, Leadership và Business Analysis', 'business', 3),
('Ngôn ngữ', 'language', 'Học tiếng Anh, Tiếng Trung và các ngôn ngữ khác', 'language', 4);
