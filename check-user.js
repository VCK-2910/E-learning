const mysql = require('mysql2/promise');

async function queryUser() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Khanh2910',
      database: 'elearning_db'
    });

    const [users] = await connection.query('SELECT id, email, role, password FROM users WHERE email=?', ['learner1@elearning.local']);
    
    if (users.length > 0) {
      const user = users[0];
      console.log('✅ User found:');
      console.log(`   ID: ${user.id}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Password hash length: ${user.password.length}`);
      console.log(`   Password hash: ${user.password.substring(0, 20)}...`);
    } else {
      console.log('❌ User not found');
    }

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

queryUser();
