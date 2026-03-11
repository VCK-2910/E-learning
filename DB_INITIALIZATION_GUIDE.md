# Database Initialization & Migration Guide

## Quick Start

### 1. Initial Setup
```bash
# Set up prisma environment
cd apps/api

# Create initial migration
npm run db:migrate:dev -- --name init

# Seed sample data
npm run db:seed
```

### 2. View Database
```bash
# Open Prisma Studio (visual DB editor)
npm run db:studio
```

### 3. Development Workflow
```bash
# After schema changes
npm run db:migrate:dev -- --name add_new_field

# Reset database (WARNING: deletes all data)
npm run db:reset

# Generate Prisma client after schema changes
npm run db:generate
```

## Database Structure Overview

- **14 Core Tables** with full relationships
- **Indices on 50+ fields** for optimal query performance
- **Cascade deletes** to maintain referential integrity
- **Audit logging** for compliance tracking
- **JSON fields** for flexible data storage (bank info, quiz options, etc.)

## Key Database Characteristics

### Performance
- Primary indices on Foreign Keys
- Secondary indices on Status, Type, and Timestamp fields
- Denormalized userId in lesson_progress for O(1) lookups
- Strategic use of DECIMAL for money fields

### Security
- Password fields are hashed (bcrypt) at application level
- No credit card storage (PCI-DSS compliant)
- Audit logs track all sensitive operations
- Row-level permissions enforced at application layer

### Data Integrity
- Unique constraints prevent duplicates (email, learnerId+courseId, etc.)
- Foreign key constraints with ON DELETE CASCADE
- NOT NULL constraints on critical fields
- CUID for user IDs (better privacy than sequential integers)

## Migration File Structure

```
prisma/
├── schema.prisma           # Main schema definition
├── seed.ts                 # Seed data for dev/testing
├── migrations/
│   └── [timestamp]_init/
│       └── migration.sql   # Auto-generated
├── DATABASE_SCHEMA.md      # This documentation
└── db.sh                   # Utility scripts
```

## Common Operations

### Add New Field to User
```typescript
// In schema.prisma
model User {
  // ...existing fields
  phone  String?  @db.VarChar(20)  // Add this
}

// Generate migration
npm run db:migrate:dev -- --name add_phone_to_user

// Apply migration
// Migration runs automatically
```

### Create New Table
```typescript
// In schema.prisma
model Certificate {
  id        Int       @id @default(autoincrement())
  userId    String
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  courseId  Int
  course    Course    @relation(fields: [courseId], references: [id])
  issuedAt  DateTime  @default(now())
  
  @@unique([userId, courseId])
  @@map("certificates")
}

// Create migration
npm run db:migrate:dev -- --name add_certificates_table
```

### Modify Existing Field
```typescript
// Before: model User { email String @unique }
// After:  model User { email String @unique @db.VarChar(255) }

// Generate migration
npm run db:migrate:dev -- --name add_email_length_constraint
```

## Production Deployment

### Pre-deployment Checks
```bash
# 1. Verify schema is correct
npm run db:generate

# 2. Test migrations in staging
npm run db:migrate:deploy

# 3. Backup production database
pg_dump elearning_db > backup.sql

# 4. Run migrations
npm run db:migrate:deploy

# 5. Verify data integrity
npm run db:studio  # Quick check
```

### Post-deployment Verification
```typescript
// Add this to deployment checklist
const userCount = await prisma.user.count();
const courseCount = await prisma.course.count();
console.log(`Users: ${userCount}, Courses: ${courseCount}`);
```

## Troubleshooting

### Migration Status Mismatch
```bash
# If local migrations don't match remote
npm run db:migrate:resolve  # Resolve conflicts

# Or reset and re-run
npm run db:reset  # DEV ONLY!
npm run db:migrate:dev -- --name fix
```

### Prisma Client Out of Sync
```bash
# Regenerate Prisma client
npm run db:generate

# If still issues, reinstall
rm -rf node_modules/.prisma
npm install
npm run db:generate
```

### Schema Validation Errors
```bash
# Format and validate schema
npx prisma format  # Auto-fix formatting
npx prisma validate  # Check for errors
```

## Backup & Recovery

### Automated Backups (Production)
```bash
# Daily backup script (add to cron)
#!/bin/bash
BACKUP_DIR="/backups/elearning"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
pg_dump $DATABASE_URL > $BACKUP_DIR/backup_$TIMESTAMP.sql
gzip $BACKUP_DIR/backup_$TIMESTAMP.sql
```

### Point-in-Time Recovery
```bash
# Restore to specific backup
mysql -h localhost -u elearning -p elearning_db < /backups/elearning/backup_20260301_120000.sql
```

## Performance Monitoring

### Query Performance
```sql
-- Enable query logging in MySQL (requires admin access)
-- SET GLOBAL slow_query_log = 'ON';
-- SET GLOBAL long_query_time = 1;

-- Check slow queries logged
SELECT * FROM mysql.slow_log 
ORDER BY query_time DESC 
LIMIT 10;
```

### Index Usage
```sql
SELECT OBJECT_SCHEMA, OBJECT_NAME, INDEX_NAME, COUNT_READ, COUNT_WRITE
FROM performance_schema.table_io_waits_summary_by_index_usage
WHERE OBJECT_SCHEMA = 'elearning_db'
ORDER BY COUNT_READ DESC;
```

## References

- [Prisma Documentation](https://www.prisma.io/docs/)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
