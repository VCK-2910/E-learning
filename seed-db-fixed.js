const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function seedDatabase() {
  let connection;
  try {
    // Connect to MySQL
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Khanh2910',
      database: 'elearning_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    console.log('✅ Connected to MySQL');

    // Check what tables exist
    const [allTables] = await connection.query("SHOW TABLES;");
    console.log('Available tables:', allTables.map(t => Object.values(t)[0]));

    // Check if users table exists (case-insensitive check for all variations)
    const tableNames = allTables.map(t => Object.values(t)[0].toLowerCase());
    const hasUserTable = tableNames.includes('user') || tableNames.includes('users');
    
    if (!hasUserTable) {
      console.log('❌ User table does not exist. Database schema not initialized.');
      await connection.end();
      return;
    }

    console.log('✅ User table exists');

    // Hash passwords
    const learnerPasswordHash = await bcrypt.hash('Learner@12345', 10);
    const adminPasswordHash = await bcrypt.hash('Admin@123456', 10);
    const instructorPasswordHash = await bcrypt.hash('Instructor@123', 10);

    // Insert learner user
    const learnerQuery = `
      INSERT INTO users (id, email, password, fullName, role, status, createdAt, updatedAt) 
      VALUES (UUID(), ?, ?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE status='ACTIVE'
    `;
    
    await connection.query(learnerQuery, [
      'learner1@elearning.local',
      learnerPasswordHash,
      'Phạm Văn Học Viên',
      'LEARNER',
      'ACTIVE'
    ]);
    console.log('✅ Created learner user: learner1@elearning.local');

    // Insert admin user
    const adminQuery = `
      INSERT INTO users (id, email, password, fullName, role, status, createdAt, updatedAt) 
      VALUES (UUID(), ?, ?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE status='ACTIVE'
    `;
    
    await connection.query(adminQuery, [
      'admin@elearning.local',
      adminPasswordHash,
      'Platform Admin',
      'ADMIN',
      'ACTIVE'
    ]);
    console.log('✅ Created admin user: admin@elearning.local');

    // Insert instructor user
    const instructorQuery = `
      INSERT INTO users (id, email, password, fullName, role, status, createdAt, updatedAt) 
      VALUES (UUID(), ?, ?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE status='ACTIVE'
    `;
    
    await connection.query(instructorQuery, [
      'instructor1@elearning.local',
      instructorPasswordHash,
      'Nguyễn Văn Giảng Viên',
      'INSTRUCTOR',
      'ACTIVE'
    ]);
    console.log('✅ Created instructor user: instructor1@elearning.local');

    // Verify users were created
    const [users] = await connection.query('SELECT email FROM users WHERE role="LEARNER"');
    console.log(`\n✅ Total learners in database: ${users.length}`);
    users.forEach(u => console.log(`   - ${u.email}`));

    console.log('\n🎉 Database seeding completed successfully!');

  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('   → MySQL is not running or not accessible at localhost:3306');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('   → Database "elearning_db" does not exist');
    }
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

seedDatabase();
