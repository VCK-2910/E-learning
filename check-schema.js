const mysql = require('mysql2/promise');

async function checkTableStructure() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Khanh2910',
      database: 'elearning_db'
    });

    // Check the users table structure
    const [columns] = await connection.query('DESCRIBE users');
    console.log('✅ Database schema for users table:');
    columns.forEach(col => {
      console.log(`  - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULL'} ${col.Extra || ''}`);
    });

    // Query the actual user
    const [users] = await connection.query('SELECT * FROM users WHERE email=?', ['learner1@elearning.local']);
    console.log('\n✅ User data from database:');
    if (users.length > 0) {
      const user = users[0];
      console.log(`  ID: ${user.id}`);
      console.log(`  email: ${user.email}`);
      console.log(`  password: ${user.password.substring(0, 40)}...`);
      console.log(`  fullName: ${user.fullName}`);
      console.log(`  role: ${user.role}`);
      console.log(`  status: ${user.status || 'N/A'}`);
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

checkTableStructure();
