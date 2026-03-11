-- =====================================================
-- USER SERVICE DATABASE
-- Database: user_service_db
-- Purpose: Quản lý người dùng, xác thực, phân quyền
-- =====================================================

CREATE DATABASE IF NOT EXISTS user_service_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE user_service_db;

-- =====================================================
-- TABLE: users
-- Purpose: Lưu trữ thông tin tài khoản người dùng
-- =====================================================
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY COMMENT 'UUID của user',
    email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Email đăng nhập, unique',
    password_hash VARCHAR(255) COMMENT 'Mật khẩu đã hash bằng bcrypt, NULL nếu OAuth',
    role ENUM('LEARNER', 'INSTRUCTOR', 'ADMIN') NOT NULL DEFAULT 'LEARNER' COMMENT 'Vai trò người dùng',
    full_name VARCHAR(100) NOT NULL COMMENT 'Tên hiển thị',
    avatar_url VARCHAR(255) COMMENT 'URL ảnh đại diện (S3/CDN)',
    bio TEXT COMMENT 'Giới thiệu bản thân (dành cho Giảng viên)',
    status ENUM('ACTIVE', 'INACTIVE', 'BANNED') NOT NULL DEFAULT 'ACTIVE' COMMENT 'Trạng thái tài khoản',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã xác thực email',
    last_login_at TIMESTAMP NULL COMMENT 'Lần đăng nhập gần nhất',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày tạo tài khoản',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Ngày cập nhật cuối',
    
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng quản lý thông tin người dùng';

-- =====================================================
-- TABLE: user_sessions  
-- Purpose: Quản lý phiên đăng nhập, JWT blacklist
-- =====================================================
CREATE TABLE user_sessions (
    id CHAR(36) PRIMARY KEY COMMENT 'UUID của session',
    user_id CHAR(36) NOT NULL COMMENT 'Reference tới users.id (không có FK)',
    token_jti VARCHAR(255) NOT NULL UNIQUE COMMENT 'JWT Token ID để revoke',
    expires_at TIMESTAMP NOT NULL COMMENT 'Thời điểm token hết hạn',
    ip_address VARCHAR(50) COMMENT 'IP địa chỉ đăng nhập',
    user_agent VARCHAR(255) COMMENT 'Browser/Device thông tin',
    is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Session còn hiệu lực',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Ngày tạo session',
    revoked_at TIMESTAMP NULL COMMENT 'Ngày thu hồi token',
    
    INDEX idx_user_id (user_id),
    INDEX idx_token_jti (token_jti),
    INDEX idx_expires_at (expires_at),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng quản lý phiên đăng nhập và JWT tokens';

-- =====================================================
-- TABLE: password_resets
-- Purpose: Quản lý token reset mật khẩu
-- =====================================================
CREATE TABLE password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36) NOT NULL COMMENT 'Reference tới users.id',
    token VARCHAR(255) NOT NULL UNIQUE COMMENT 'Reset token (hash)',
    expires_at TIMESTAMP NOT NULL COMMENT 'Thời điểm token hết hạn (15 phút)',
    used_at TIMESTAMP NULL COMMENT 'Thời điểm sử dụng token',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng quản lý yêu cầu reset mật khẩu';

-- =====================================================
-- TABLE: email_verifications
-- Purpose: Quản lý token xác thực email
-- =====================================================
CREATE TABLE email_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id CHAR(36) NOT NULL COMMENT 'Reference tới users.id',
    token VARCHAR(255) NOT NULL UNIQUE COMMENT 'Verification token',
    expires_at TIMESTAMP NOT NULL COMMENT 'Thời điểm hết hạn (24 giờ)',
    verified_at TIMESTAMP NULL COMMENT 'Thời điểm xác thực thành công',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_user_id (user_id),
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng quản lý xác thực email';

-- =====================================================
-- SAMPLE DATA (Optional - for development)
-- =====================================================
-- Admin user (password: Admin@123456)
INSERT INTO users (id, email, password_hash, role, full_name, status, email_verified) VALUES
('550e8400-e29b-41d4-a716-446655440000', 'admin@elearning.local', '$2b$10$rQZ5jX9X9X9X9X9X9X9X9OExample', 'ADMIN', 'Platform Admin', 'ACTIVE', TRUE);

-- Instructor user (password: Instructor@123)
INSERT INTO users (id, email, password_hash, role, full_name, bio, status, email_verified) VALUES
('550e8400-e29b-41d4-a716-446655440001', 'instructor1@elearning.local', '$2b$10$rQZ5jX9X9X9X9X9X9X9X9OExample', 'INSTRUCTOR', 'Nguyễn Văn Giảng Viên', 'Chuyên gia lập trình React và Node.js với 10 năm kinh nghiệm', 'ACTIVE', TRUE);

-- Learner user (password: Learner@12345)
INSERT INTO users (id, email, password_hash, role, full_name, status, email_verified) VALUES
('550e8400-e29b-41d4-a716-446655440002', 'learner1@elearning.local', '$2b$10$rQZ5jX9X9X9X9X9X9X9X9OExample', 'LEARNER', 'Phạm Văn Học Viên', 'ACTIVE', TRUE);
