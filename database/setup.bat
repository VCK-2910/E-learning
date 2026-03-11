@echo off
REM =====================================================
REM E-Learning Platform - Database Setup Script (Windows)
REM Purpose: Tạo tất cả databases cho Microservices
REM =====================================================

echo ======================================
echo E-Learning Platform - Database Setup
echo ======================================
echo.

REM Ensure mysql CLI is available (auto-detect common install paths)
if exist "C:\xampp\mysql\bin\mysql.exe" set "PATH=C:\xampp\mysql\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 8.0\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 8.4\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Server 9.5\bin\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Server 9.5\bin;%PATH%"
if exist "C:\Program Files\MySQL\MySQL Workbench 8.0 CE\mysql.exe" set "PATH=C:\Program Files\MySQL\MySQL Workbench 8.0 CE;%PATH%"

REM Prompt for MySQL credentials
if "%MYSQL_USER%"=="" (
    set /p MYSQL_USER="Enter MySQL username [root]: "
)
if "%MYSQL_USER%"=="" set MYSQL_USER=root

if "%MYSQL_PASSWORD%"=="" (
    set /p MYSQL_PASSWORD="Enter MySQL password: "
)

echo.
echo Testing MySQL connection...
mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "SELECT 1;" >nul 2>&1

if errorlevel 1 (
    echo [ERROR] MySQL connection failed. Please check credentials.
    pause
    exit /b 1
)

echo [OK] MySQL connection successful
echo.

REM Create databases
echo Creating databases...

mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS user_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create user_service_db
) else (
    echo [OK] Created user_service_db
)

mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS course_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create course_service_db
) else (
    echo [OK] Created course_service_db
)

mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS enrollment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create enrollment_service_db
) else (
    echo [OK] Created enrollment_service_db
)

mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS payment_service_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if errorlevel 1 (
    echo [ERROR] Failed to create payment_service_db
) else (
    echo [OK] Created payment_service_db
)

echo.
echo Importing SQL schemas...

if exist 01_user_service_db.sql (
    echo Importing 01_user_service_db.sql...
    mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% user_service_db < 01_user_service_db.sql
    if errorlevel 1 (
        echo [ERROR] Failed to import 01_user_service_db.sql
    ) else (
        echo [OK] Imported 01_user_service_db.sql
    )
)

if exist 02_course_service_db.sql (
    echo Importing 02_course_service_db.sql...
    mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% course_service_db < 02_course_service_db.sql
    if errorlevel 1 (
        echo [ERROR] Failed to import 02_course_service_db.sql
    ) else (
        echo [OK] Imported 02_course_service_db.sql
    )
)

if exist 03_enrollment_service_db.sql (
    echo Importing 03_enrollment_service_db.sql...
    mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% enrollment_service_db < 03_enrollment_service_db.sql
    if errorlevel 1 (
        echo [ERROR] Failed to import 03_enrollment_service_db.sql
    ) else (
        echo [OK] Imported 03_enrollment_service_db.sql
    )
)

if exist 04_payment_service_db.sql (
    echo Importing 04_payment_service_db.sql...
    mysql -u%MYSQL_USER% -p%MYSQL_PASSWORD% payment_service_db < 04_payment_service_db.sql
    if errorlevel 1 (
        echo [ERROR] Failed to import 04_payment_service_db.sql
    ) else (
        echo [OK] Imported 04_payment_service_db.sql
    )
)

echo.
echo ======================================
echo Database setup completed!
echo ======================================
echo.
echo Databases created:
echo   1. user_service_db
echo   2. course_service_db
echo   3. enrollment_service_db
echo   4. payment_service_db
echo.
echo Next steps:
echo   1. Update .env with database connection strings
echo   2. Run Prisma migrations: pnpm prisma:generate
echo   3. Seed data (optional): pnpm prisma:seed
echo.
pause
