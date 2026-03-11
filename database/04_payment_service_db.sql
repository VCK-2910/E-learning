-- =====================================================
-- PAYMENT SERVICE DATABASE
-- Database: payment_service_db
-- Purpose: Quản lý đơn hàng, thanh toán, ví, payout
-- =====================================================

CREATE DATABASE IF NOT EXISTS payment_service_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE payment_service_db;

-- =====================================================
-- TABLE: orders
-- Purpose: Đơn hàng mua khóa học
-- =====================================================
CREATE TABLE orders (
    id VARCHAR(50) PRIMARY KEY COMMENT 'Mã đơn hàng (ORD-20260309-12345)',
    learner_id CHAR(36) NOT NULL COMMENT 'UUID từ User Service (không có FK)',
    learner_email VARCHAR(255) NOT NULL COMMENT 'Cache email để gửi hóa đơn',
    learner_name VARCHAR(100) COMMENT 'Cache tên học viên',
    course_id INT NOT NULL COMMENT 'ID từ Course Service (không có FK)',
    course_title VARCHAR(255) NOT NULL COMMENT 'Cache tên khóa học',
    instructor_id CHAR(36) NOT NULL COMMENT 'Cache instructor ID để phân chia doanh thu',
    amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền thanh toán cuối cùng',
    original_price DECIMAL(12,2) NOT NULL COMMENT 'Giá gốc khóa học',
    discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Số tiền giảm giá',
    discount_code VARCHAR(50) COMMENT 'Mã giảm giá đã dùng',
    platform_fee_pct DECIMAL(5,2) NOT NULL DEFAULT 20.00 COMMENT '% phí nền tảng (20%)',
    platform_fee DECIMAL(12,2) NOT NULL COMMENT 'Số tiền phí = amount * platform_fee_pct / 100',
    instructor_earning DECIMAL(12,2) NOT NULL COMMENT 'Tiền giảng viên nhận = amount - platform_fee',
    status ENUM('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED') NOT NULL DEFAULT 'PENDING' COMMENT 'Trạng thái đơn',
    payment_method VARCHAR(50) NOT NULL COMMENT 'VNPAY, MOMO, BANK_TRANSFER',
    transaction_id VARCHAR(100) UNIQUE COMMENT 'Mã GD từ cổng thanh toán',
    payment_url TEXT COMMENT 'URL redirect thanh toán',
    paid_at TIMESTAMP NULL COMMENT 'Thời điểm thanh toán thành công',
    refunded_at TIMESTAMP NULL COMMENT 'Thời điểm hoàn tiền',
    refund_reason TEXT COMMENT 'Lý do hoàn tiền',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_learner_id (learner_id),
    INDEX idx_course_id (course_id),
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_status (status),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_paid_at (paid_at),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng đơn hàng';

-- =====================================================
-- TABLE: wallets
-- Purpose: Ví điện tử của Giảng viên
-- =====================================================
CREATE TABLE wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    instructor_id CHAR(36) NOT NULL UNIQUE COMMENT 'UUID từ User Service (1-1 relationship)',
    instructor_name VARCHAR(100) COMMENT 'Cache tên giảng viên',
    instructor_email VARCHAR(255) COMMENT 'Cache email',
    balance DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Số dư khả dụng',
    total_earned DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Tổng doanh thu trọn đời',
    total_withdrawn DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Tổng đã rút',
    pending_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00 COMMENT 'Số tiền đang chờ xử lý',
    last_payout_at TIMESTAMP NULL COMMENT 'Lần rút tiền gần nhất',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_balance (balance)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng ví điện tử giảng viên';

-- =====================================================
-- TABLE: wallet_transactions
-- Purpose: Lịch sử giao dịch ví (Audit log)
-- =====================================================
CREATE TABLE wallet_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    wallet_id INT NOT NULL COMMENT 'FK tới wallets',
    instructor_id CHAR(36) NOT NULL COMMENT 'Duplicate để query',
    transaction_type ENUM('EARNING', 'PAYOUT', 'REFUND', 'ADJUSTMENT', 'FEE') NOT NULL COMMENT 'Loại giao dịch',
    amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền (+ hoặc -)',
    balance_before DECIMAL(12,2) NOT NULL COMMENT 'Số dư trước GD',
    balance_after DECIMAL(12,2) NOT NULL COMMENT 'Số dư sau GD',
    reference_id VARCHAR(50) COMMENT 'Order ID hoặc Payout Request ID',
    reference_type VARCHAR(50) COMMENT 'ORDER, PAYOUT_REQUEST',
    description VARCHAR(255) COMMENT 'Mô tả giao dịch',
    metadata JSON COMMENT 'Thông tin thêm',
    transaction_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm GD',
    
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    INDEX idx_wallet_id (wallet_id),
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_transaction_type (transaction_type),
    INDEX idx_reference_id (reference_id),
    INDEX idx_transaction_at (transaction_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng lịch sử giao dịch ví';

-- =====================================================
-- TABLE: payout_requests
-- Purpose: Lệnh rút tiền của Giảng viên
-- =====================================================
CREATE TABLE payout_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    instructor_id CHAR(36) NOT NULL COMMENT 'UUID từ User Service',
    instructor_name VARCHAR(100) COMMENT 'Cache tên',
    instructor_email VARCHAR(255) COMMENT 'Cache email',
    wallet_id INT NOT NULL COMMENT 'FK tới wallets',
    amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền yêu cầu rút',
    bank_info JSON NOT NULL COMMENT 'Thông tin NH: {"bank_code": "VCB", "account_no": "", "account_name": ""}',
    status ENUM('PENDING', 'PROCESSING', 'PAID', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING' COMMENT 'Trạng thái',
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời điểm gửi yêu cầu',
    processed_by CHAR(36) COMMENT 'Admin ID người xử lý',
    processed_at TIMESTAMP NULL COMMENT 'Thời điểm xử lý',
    proof_url VARCHAR(255) COMMENT 'Link ảnh bill chuyển khoản',
    transaction_ref VARCHAR(100) COMMENT 'Mã GD chuyển khoản ngân hàng',
    admin_note TEXT COMMENT 'Ghi chú Admin',
    reject_reason TEXT COMMENT 'Lý do từ chối',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (wallet_id) REFERENCES wallets(id) ON DELETE CASCADE,
    INDEX idx_instructor_id (instructor_id),
    INDEX idx_wallet_id (wallet_id),
    INDEX idx_status (status),
    INDEX idx_requested_at (requested_at),
    INDEX idx_processed_at (processed_at),
    
    CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng yêu cầu rút tiền';

-- =====================================================
-- TABLE: discount_codes
-- Purpose: Mã giảm giá
-- =====================================================
CREATE TABLE discount_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Mã giảm giá',
    name VARCHAR(100) NOT NULL COMMENT 'Tên chương trình',
    description TEXT COMMENT 'Mô tả',
    discount_type ENUM('PERCENTAGE', 'FIXED_AMOUNT') NOT NULL COMMENT 'Loại giảm giá',
    discount_value DECIMAL(12,2) NOT NULL COMMENT 'Giá trị (% hoặc VNĐ)',
    min_order_amount DECIMAL(12,2) DEFAULT 0.00 COMMENT 'Đơn tối thiểu',
    max_discount DECIMAL(12,2) COMMENT 'Giảm tối đa (cho PERCENTAGE)',
    applicable_to ENUM('ALL', 'SPECIFIC_COURSES', 'SPECIFIC_CATEGORIES') DEFAULT 'ALL' COMMENT 'Áp dụng cho',
    course_ids JSON COMMENT 'Danh sách course IDs (nếu SPECIFIC_COURSES)',
    category_ids JSON COMMENT 'Danh sách category IDs (nếu SPECIFIC_CATEGORIES)',
    usage_limit INT COMMENT 'Số lượt dùng tối đa (NULL = không giới hạn)',
    used_count INT NOT NULL DEFAULT 0 COMMENT 'Số lần đã dùng',
    user_limit INT DEFAULT 1 COMMENT 'Số lần 1 user có thể dùng',
    valid_from TIMESTAMP NOT NULL COMMENT 'Ngày bắt đầu',
    valid_until TIMESTAMP NOT NULL COMMENT 'Ngày hết hạn',
    is_active BOOLEAN NOT NULL DEFAULT TRUE COMMENT 'Kích hoạt',
    created_by CHAR(36) COMMENT 'Admin ID người tạo',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_code (code),
    INDEX idx_is_active (is_active),
    INDEX idx_valid_from (valid_from),
    INDEX idx_valid_until (valid_until)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng mã giảm giá';

-- =====================================================
-- TABLE: discount_usage
-- Purpose: Lịch sử sử dụng mã giảm giá
-- =====================================================
CREATE TABLE discount_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    discount_code_id INT NOT NULL COMMENT 'FK tới discount_codes',
    user_id CHAR(36) NOT NULL COMMENT 'User ID đã dùng',
    order_id VARCHAR(50) NOT NULL COMMENT 'Order ID',
    discount_amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền đã giảm',
    used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (discount_code_id) REFERENCES discount_codes(id) ON DELETE CASCADE,
    INDEX idx_discount_code_id (discount_code_id),
    INDEX idx_user_id (user_id),
    INDEX idx_order_id (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng lịch sử dùng mã giảm giá';

-- =====================================================
-- TABLE: refund_requests
-- Purpose: Yêu cầu hoàn tiền
-- =====================================================
CREATE TABLE refund_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(50) NOT NULL COMMENT 'FK tới orders',
    user_id CHAR(36) NOT NULL COMMENT 'User ID yêu cầu',
    reason TEXT NOT NULL COMMENT 'Lý do hoàn tiền',
    status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    refund_amount DECIMAL(12,2) NOT NULL COMMENT 'Số tiền hoàn',
    processed_by CHAR(36) COMMENT 'Admin ID xử lý',
    processed_at TIMESTAMP NULL,
    admin_note TEXT COMMENT 'Ghi chú Admin',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_order_id (order_id),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng yêu cầu hoàn tiền';

-- =====================================================
-- TABLE: payment_webhooks
-- Purpose: Log webhook callbacks từ payment gateways
-- =====================================================
CREATE TABLE payment_webhooks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL COMMENT 'VNPAY, MOMO',
    order_id VARCHAR(50) COMMENT 'Order ID liên quan',
    transaction_id VARCHAR(100) COMMENT 'Transaction ID từ gateway',
    event_type VARCHAR(100) COMMENT 'payment.success, payment.failed',
    payload JSON NOT NULL COMMENT 'Full webhook payload',
    signature VARCHAR(500) COMMENT 'HMAC signature',
    is_verified BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã verify signature',
    is_processed BOOLEAN NOT NULL DEFAULT FALSE COMMENT 'Đã xử lý',
    processed_at TIMESTAMP NULL,
    error_message TEXT COMMENT 'Lỗi khi xử lý (nếu có)',
    received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_provider (provider),
    INDEX idx_order_id (order_id),
    INDEX idx_transaction_id (transaction_id),
    INDEX idx_is_processed (is_processed),
    INDEX idx_received_at (received_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
COMMENT='Bảng log webhook thanh toán';
