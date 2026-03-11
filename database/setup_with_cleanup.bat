@echo off
REM =====================================================
REM E-Learning Platform - Database Setup with Cleanup
REM Purpose: Drop old database & create new microservices databases
REM =====================================================

echo ======================================
echo E-Learning Platform - Database Setup
echo (With cleanup of old elearning_db)
echo ======================================
echo.

REM Auto-detect MySQL paths
if exist "C:\xampp\mysql\bin\mysql.exe" set "PATH=C:\xampp\mysql\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 8.4\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 9.5\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 9.5\bin;%PATH%"

REM MySQL credentials
set MYSQL_USER=root
set MYSQL_PASSWORD=Khanh2910#

echo Testing MySQL connection...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "SELECT 1;" >nul 2>&1

if errorlevel 1 (
    echo [ERROR] MySQL connection failed. Please check credentials.
    pause
    exit /b 1
)

echo [OK] MySQL connection successful
echo.

REM Drop old database
echo Dropping old database (elearning_db)...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "DROP DATABASE IF EXISTS elearning_db;"
if errorlevel 1 (
    echo [ERROR] Failed to drop elearning_db
    pause
    exit /b 1
) else (
    echo [OK] Dropped elearning_db
)

echo.
echo Creating new microservices databases...
echo.

REM Create User Service Database
echo [1/4] Creating user_service_db...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "DROP DATABASE IF EXISTS user_service_db; CREATE DATABASE user_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create user_service_db
    pause
    exit /b 1
)
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% user_service_db < 01_user_service_db.sql
if errorlevel 1 (
    echo [ERROR] Failed to import 01_user_service_db.sql
    pause
    exit /b 1
)
echo [OK] user_service_db created and imported
echo.

REM Create Course Service Database
echo [2/4] Creating course_service_db...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "DROP DATABASE IF EXISTS course_service_db; CREATE DATABASE course_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create course_service_db
    pause
    exit /b 1
)
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% course_service_db < 02_course_service_db.sql
if errorlevel 1 (
    echo [ERROR] Failed to import 02_course_service_db.sql
    pause
    exit /b 1
)
echo [OK] course_service_db created and imported
echo.

REM Create Enrollment Service Database
echo [3/4] Creating enrollment_service_db...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "DROP DATABASE IF EXISTS enrollment_service_db; CREATE DATABASE enrollment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create enrollment_service_db
    pause
    exit /b 1
)
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% enrollment_service_db < 03_enrollment_service_db.sql
if errorlevel 1 (
    echo [ERROR] Failed to import 03_enrollment_service_db.sql
    pause
    exit /b 1
)
echo [OK] enrollment_service_db created and imported
echo.

REM Create Payment Service Database
echo [4/4] Creating payment_service_db...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "DROP DATABASE IF EXISTS payment_service_db; CREATE DATABASE payment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create payment_service_db
    pause
    exit /b 1
)
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% payment_service_db < 04_payment_service_db.sql
if errorlevel 1 (
    echo [ERROR] Failed to import 04_payment_service_db.sql
    pause
    exit /b 1
)
echo [OK] payment_service_db created and imported
echo.

echo ======================================
echo SUCCESS! All databases created.
echo ======================================
echo.
echo Databases available:
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "SHOW DATABASES LIKE '%service%';"
echo.
echo Setup complete!
pause
