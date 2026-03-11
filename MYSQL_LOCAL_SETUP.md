# MySQL Local Setup cho E-learning Platform

Vì Docker có vấn đề pull image, chúng ta sẽ cài MySQL 8.0 trực tiếp trên Windows.

## 1. Tải MySQL Community Server 8.0

**Download tại**: https://dev.mysql.com/downloads/mysql/

1. Chọn **MySQL Community Server 8.0**
2. Chọn **Windows (x86, 64-bit, MSI Installer)**
3. Download file `mysql-installer-community-8.0.x-winx64.msi`

## 2. Cài đặt MySQL

### Bước 1: Chạy Installer
- Mở file `mysql-installer-community-8.0.x-winx64.msi`
- Chọn **Server only** hoặc **Full** (khuyến nghị: Full)

### Bước 2: Cấu hình MySQL Server
```
Port: 3306
Server type: MySQL Server (Multi-user environment)
MySQL Execution User: MySQL80 (Local System)
```

### Bước 3: MySQL Server Configuration
```
Configuration Type: Development Computer
MySQL Port: 3306
MySQL X Protocol Port: 33060
```

### Bước 4: Accounts and Roles
```
Root account password: Khanh2910#
Add MySQL User:
  - Username: elearning
  - Password: password123
  - Role: DB Admin
```

### Bước 5: Windows Service
```
Configure MySQL Server as a Windows Service
Service Name: MySQL80
Start the MySQL Server at System Startup: ✓ (Checked)
```

## 3. Xác nhận cài đặt thành công

```bash
# Mở PowerShell và kiểm tra
mysql --version

# Đăng nhập vào MySQL
mysql -u root -p

# Password: Khanh2910#
```

## 4. Tạo Database cho E-learning

```sql
-- Đăng nhập với root
mysql -u root -p

-- Nhập password: Khanh2910#

-- Chạy các lệnh sau:
CREATE DATABASE IF NOT EXISTS elearning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'elearning'@'localhost' IDENTIFIED BY 'password123';

GRANT ALL PRIVILEGES ON elearning_db.* TO 'elearning'@'localhost';

GRANT ALL PRIVILEGES ON elearning_db.* TO 'elearning'@'127.0.0.1';

FLUSH PRIVILEGES;

-- Kiểm tra xem database đã được tạo
SHOW DATABASES;

-- Kiểm tra user
SELECT user, host FROM mysql.user WHERE user='elearning';
```

## 5. Cập nhật .env file

```bash
# Tại d:\E-learning\.env hoặc .env.example
DATABASE_URL=mysql://elearning:password123@localhost:3306/elearning_db

# Hoặc nếu dùng 127.0.0.1
DATABASE_URL=mysql://elearning:password123@127.0.0.1:3306/elearning_db
```

## 6. Chạy Database Migrations

```bash
cd apps/api

# Cài dependencies
npm install

# Tạo migration đầu tiên
npm run db:migrate:dev --name init

# Seed dữ liệu
npm run db:seed

# Mở Prisma Studio để xem dữ liệu
npm run db:studio
```

## 7. Kiểm tra kết nối

```bash
# Từ PowerShell, kiểm tra kết nối
mysql -h localhost -u elearning -p elearning_db

# Password: password123

# Sau đó:
SHOW TABLES;
SELECT COUNT(*) FROM users;
```

## 8. Các lệnh hữu ích

```bash
# Bắt đầu MySQL Service
net start MySQL80

# Dừng MySQL Service
net stop MySQL80

# Xem trạng thái
sc query MySQL80

# Truy cập MySQL command line
mysql -u elearning -p elearning_db

# Backup database
mysqldump -u elearning -p elearning_db > backup.sql

# Restore database
mysql -u elearning -p elearning_db < backup.sql
```

## 9. Troubleshooting

### Lỗi: "Can't connect to MySQL server on 'localhost'"
```bash
# Kiểm tra MySQL service đang chạy
sc query MySQL80

# Nếu không chạy, start nó
net start MySQL80
```

### Lỗi: "Access denied for user 'elearning'@'localhost'"
```bash
# Kiểm tra lại password và username
mysql -u elearning -p
# Password: password123

# Nếu quên password, reset qua root:
mysql -u root -p
ALTER USER 'elearning'@'localhost' IDENTIFIED BY 'password123';
FLUSH PRIVILEGES;
```

### Lỗi: "Unknown database 'elearning_db'"
```bash
# Tạo lại database
mysql -u root -p
CREATE DATABASE elearning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## 10. Chuẩn bị Prisma

```bash
cd apps/api

# Sinh Prisma Client
npm run db:generate

# Đồng bộ schema với database
npm run db:push

# Hoặc tạo migration
npm run db:migrate:dev --name init

# Seed dữ liệu
npm run db:seed
```

---

**Sau khi hoàn thành các bước trên, database của bạn sẽ sẵn sàng để phát triển!** ✅

### Lưu ý quan trọng:
- Giữ MySQL service chạy ở chế độ nền
- Connection string: `mysql://elearning:password123@localhost:3306/elearning_db`
- Port: 3306
- Username: elearning
- Password: password123
- Database: elearning_db
