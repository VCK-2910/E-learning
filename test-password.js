const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function testPassword() {
  const plainPassword = 'Learner@12345';
  
  // Test 1: Hash directly
  console.log('Test 1: Direct bcrypt hash/compare');
  const hash1 = await bcrypt.hash(plainPassword, 10);
  const match1 = await bcrypt.compare(plainPassword, hash1);
  console.log(`  Generated hash: ${hash1.substring(0, 30)}...`);
  console.log(`  Direct compare result: ${match1}`);
  
  // Test 2: Compare with hash from database
  console.log('\nTest 2: Compare with database hash');
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Khanh2910',
      database: 'elearning_db'
    });

    const [users] = await connection.query('SELECT password FROM users WHERE email=?', ['learner1@elearning.local']);
    
    if (users.length > 0) {
      const dbHash = users[0].password;
      console.log(`  DB hash: ${dbHash.substring(0, 30)}...`);
      console.log(`  DB hash type: ${typeof dbHash}`);
      console.log(`  DB hash length: ${dbHash.length}`);
      
      const match2 = await bcrypt.compare(plainPassword, dbHash);
      console.log(`  bcrypt.compare result: ${match2}`);
      
      // Try with string conversion
      const dbHashStr = String(dbHash);
      const match3 = await bcrypt.compare(plainPassword, dbHashStr);
      console.log(`  bcrypt.compare (string converted) result: ${match3}`);
      
    } else {
      console.log('  ❌ User not found');
    }
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

testPassword();
