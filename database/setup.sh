#!/bin/bash
# =====================================================
# E-Learning Platform - Database Setup Script
# Purpose: Tạo tất cả databases cho Microservices
# =====================================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "======================================"
echo "E-Learning Platform - Database Setup"
echo "======================================"
echo ""

# Prompt for MySQL credentials
read -p "Enter MySQL username [root]: " MYSQL_USER
MYSQL_USER=${MYSQL_USER:-root}

read -sp "Enter MySQL password: " MYSQL_PASSWORD
echo ""

# Test MySQL connection
echo ""
echo -e "${YELLOW}Testing MySQL connection...${NC}"
mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "SELECT 1;" > /dev/null 2>&1

if [ $? -ne 0 ]; then
    echo -e "${RED}✗ MySQL connection failed. Please check credentials.${NC}"
    exit 1
fi

echo -e "${GREEN}✓ MySQL connection successful${NC}"
echo ""

# Create databases
echo -e "${YELLOW}Creating databases...${NC}"

databases=("user_service_db" "course_service_db" "enrollment_service_db" "payment_service_db")

for db in "${databases[@]}"; do
    echo -n "Creating '$db'... "
    mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "CREATE DATABASE IF NOT EXISTS $db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✓${NC}"
    else
        echo -e "${RED}✗${NC}"
    fi
done

echo ""

# Import SQL files
echo -e "${YELLOW}Importing SQL schemas...${NC}"

sql_files=(
    "01_user_service_db.sql:user_service_db"
    "02_course_service_db.sql:course_service_db"
    "03_enrollment_service_db.sql:enrollment_service_db"
    "04_payment_service_db.sql:payment_service_db"
)

for item in "${sql_files[@]}"; do
    IFS=':' read -r file db <<< "$item"
    
    if [ -f "$file" ]; then
        echo -n "Importing '$file' into '$db'... "
        mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$db" < "$file" 2>/dev/null
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓${NC}"
        else
            echo -e "${RED}✗${NC}"
        fi
    else
        echo -e "${RED}File not found: $file${NC}"
    fi
done

echo ""
echo -e "${GREEN}======================================"
echo "Database setup completed!"
echo "======================================${NC}"
echo ""
echo "Databases created:"
echo "  1. user_service_db"
echo "  2. course_service_db"
echo "  3. enrollment_service_db"
echo "  4. payment_service_db"
echo ""
echo "Next steps:"
echo "  1. Update .env with database connection strings"
echo "  2. Run Prisma migrations: pnpm prisma:generate"
echo "  3. Seed data (optional): pnpm prisma:seed"
echo ""
