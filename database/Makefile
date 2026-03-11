# =====================================================
# E-Learning Platform - Database Makefile
# =====================================================

.PHONY: help setup start stop restart clean backup restore logs

# Default target
help:
	@echo "======================================"
	@echo "E-Learning Database Commands"
	@echo "======================================"
	@echo ""
	@echo "Available commands:"
	@echo "  make setup       - Setup all databases (SQL scripts)"
	@echo "  make docker-up   - Start Docker containers"
	@echo "  make docker-down - Stop Docker containers"
	@echo "  make restart     - Restart all containers"
	@echo "  make clean       - Remove all containers and volumes"
	@echo "  make logs        - Show container logs"
	@echo "  make backup      - Backup all databases"
	@echo "  make restore     - Restore databases from backup"
	@echo "  make connect-user    - Connect to User Service DB"
	@echo "  make connect-course  - Connect to Course Service DB"
	@echo "  make connect-enrollment - Connect to Enrollment Service DB"
	@echo "  make connect-payment - Connect to Payment Service DB"
	@echo ""

# Setup databases using SQL scripts
setup:
	@echo "Running database setup script..."
	@bash setup.sh

# Setup using Windows batch script
setup-windows:
	@echo "Running database setup script (Windows)..."
	@cmd /c setup.bat

# Start Docker containers
docker-up:
	@echo "Starting Docker containers..."
	docker-compose up -d
	@echo "Waiting for databases to be ready..."
	@sleep 10
	@echo "✓ All services started!"
	@echo ""
	@echo "Services:"
	@echo "  - User DB:       localhost:3306"
	@echo "  - Course DB:     localhost:3307"
	@echo "  - Enrollment DB: localhost:3308"
	@echo "  - Payment DB:    localhost:3309"
	@echo "  - Redis:         localhost:6379"
	@echo "  - RabbitMQ:      localhost:5672 (UI: 15672)"
	@echo "  - phpMyAdmin:    http://localhost:8080"
	@echo ""

# Stop Docker containers
docker-down:
	@echo "Stopping Docker containers..."
	docker-compose down
	@echo "✓ All services stopped!"

# Restart containers
restart:
	@echo "Restarting Docker containers..."
	docker-compose restart
	@echo "✓ Services restarted!"

# Clean up (remove containers and volumes)
clean:
	@echo "⚠️  WARNING: This will delete all data!"
	@read -p "Are you sure? (yes/no): " confirm; \
	if [ "$$confirm" = "yes" ]; then \
		docker-compose down -v; \
		echo "✓ Cleaned up all containers and volumes"; \
	else \
		echo "Cancelled."; \
	fi

# Show logs
logs:
	docker-compose logs -f

# Show logs for specific service
logs-user:
	docker-compose logs -f mysql-user-service

logs-course:
	docker-compose logs -f mysql-course-service

logs-enrollment:
	docker-compose logs -f mysql-enrollment-service

logs-payment:
	docker-compose logs -f mysql-payment-service

# Backup all databases
backup:
	@echo "Creating backup directory..."
	@mkdir -p backups
	@DATE=$$(date +%Y%m%d_%H%M%S); \
	echo "Backing up databases to backups/backup_$$DATE/..."; \
	mkdir -p backups/backup_$$DATE; \
	docker exec elearning-user-db mysqldump -uroot -proot123 user_service_db > backups/backup_$$DATE/user_service_db.sql; \
	docker exec elearning-course-db mysqldump -uroot -proot123 course_service_db > backups/backup_$$DATE/course_service_db.sql; \
	docker exec elearning-enrollment-db mysqldump -uroot -proot123 enrollment_service_db > backups/backup_$$DATE/enrollment_service_db.sql; \
	docker exec elearning-payment-db mysqldump -uroot -proot123 payment_service_db > backups/backup_$$DATE/payment_service_db.sql; \
	echo "✓ Backup completed: backups/backup_$$DATE/"

# Restore from backup
restore:
	@echo "Available backups:"
	@ls -1 backups/ 2>/dev/null || echo "No backups found"
	@echo ""
	@read -p "Enter backup folder name (e.g., backup_20260309_143000): " backup_name; \
	if [ -d "backups/$$backup_name" ]; then \
		echo "Restoring from backups/$$backup_name/..."; \
		docker exec -i elearning-user-db mysql -uroot -proot123 user_service_db < backups/$$backup_name/user_service_db.sql; \
		docker exec -i elearning-course-db mysql -uroot -proot123 course_service_db < backups/$$backup_name/course_service_db.sql; \
		docker exec -i elearning-enrollment-db mysql -uroot -proot123 enrollment_service_db < backups/$$backup_name/enrollment_service_db.sql; \
		docker exec -i elearning-payment-db mysql -uroot -proot123 payment_service_db < backups/$$backup_name/payment_service_db.sql; \
		echo "✓ Restore completed!"; \
	else \
		echo "❌ Backup folder not found: $$backup_name"; \
	fi

# Connect to databases via CLI
connect-user:
	docker exec -it elearning-user-db mysql -uroot -proot123 user_service_db

connect-course:
	docker exec -it elearning-course-db mysql -uroot -proot123 course_service_db

connect-enrollment:
	docker exec -it elearning-enrollment-db mysql -uroot -proot123 enrollment_service_db

connect-payment:
	docker exec -it elearning-payment-db mysql -uroot -proot123 payment_service_db

# Health check
health:
	@echo "Checking service health..."
	@echo ""
	@docker ps --filter "name=elearning-" --format "table {{.Names}}\t{{.Status}}"

# Database statistics
stats:
	@echo "=== User Service DB Stats ==="
	@docker exec elearning-user-db mysql -uroot -proot123 -e "SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = 'user_service_db';" 2>/dev/null
	@echo ""
	@echo "=== Course Service DB Stats ==="
	@docker exec elearning-course-db mysql -uroot -proot123 -e "SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = 'course_service_db';" 2>/dev/null
	@echo ""
	@echo "=== Enrollment Service DB Stats ==="
	@docker exec elearning-enrollment-db mysql -uroot -proot123 -e "SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = 'enrollment_service_db';" 2>/dev/null
	@echo ""
	@echo "=== Payment Service DB Stats ==="
	@docker exec elearning-payment-db mysql -uroot -proot123 -e "SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema = 'payment_service_db';" 2>/dev/null
