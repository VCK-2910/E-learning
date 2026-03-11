# 🚀 Hướng dẫn Nhanh - Khởi động Database

**Vì Docker gặp vấn đề, hãy cài MySQL trực tiếp trên Windows**

## ✅ Bước 1: Tải & Cài MySQL 8.0

1. Tải tại: https://dev.mysql.com/downloads/mysql/
2. Chọn "Windows (x86, 64-bit, MSI Installer)"  
3. Chạy installer
4. Cấu hình:
   - Root password: **Khanh2910#**
   - Tạo user: **elearning** / **password123**
   - Port: **3306**

## ✅ Bước 2: Tạo Database

Mở PowerShell/CMD rồi chạy:

```bash
mysql -u root -p
# Nhập password: Khanh2910#
```

Trong MySQL shell, chạy:

```sql
CREATE DATABASE elearning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'elearning'@'localhost' IDENTIFIED BY 'password123';

GRANT ALL PRIVILEGES ON elearning_db.* TO 'elearning'@'localhost';

FLUSH PRIVILEGES;

EXIT;
```

## ✅ Bước 3: Kiểm tra Kết nối

```bash
mysql -h localhost -u elearning -p elearning_db
# Nhập password: password123

# Nếu vào được MySQL > EXIT
```

## ✅ Bước 4: Chạy Prisma Migrations

```bash
cd d:\E-learning\apps\api

npm install

npm run db:migrate:dev --name init

npm run db:seed

npm run db:studio
```

## ✅ Xong!

**Database bây giờ đã sẵn sàng** ✅

| Thông tin | Giá trị |
|-----------|--------|
| Host | localhost / 127.0.0.1 |
| Port | 3306 |
| Database | elearning_db |
| Username | elearning |
| Password | password123 |
| Connection String | `mysql://elearning:password123@localhost:3306/elearning_db` |

---

### 💡 Các lệnh hữu ích

```bash
# Bắt đầu MySQL
net start MySQL80

# Dừng MySQL
net stop MySQL80

# Xem trạng thái
sc query MySQL80

# Xem tất cả databases
mysql -u elearning -p -e "SHOW DATABASES;"

# Xem tất cả tables
mysql -u elearning -p elearning_db -e "SHOW TABLES;"

# Xem dữ liệu
mysql -u elearning -p elearning_db -e "SELECT * FROM users;"
```

---

**Tham khảo chi tiết**: [`MYSQL_LOCAL_SETUP.md`](MYSQL_LOCAL_SETUP.md)
