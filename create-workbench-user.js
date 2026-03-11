const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: 'Khanh2910#',
  });

  await conn.query("CREATE USER IF NOT EXISTS 'elearning'@'localhost' IDENTIFIED BY 'Elearning@123'");
  await conn.query("CREATE USER IF NOT EXISTS 'elearning'@'127.0.0.1' IDENTIFIED BY 'Elearning@123'");
  await conn.query("GRANT ALL PRIVILEGES ON elearning_db.* TO 'elearning'@'localhost'");
  await conn.query("GRANT ALL PRIVILEGES ON elearning_db.* TO 'elearning'@'127.0.0.1'");
  await conn.query('FLUSH PRIVILEGES');

  const [rows] = await conn.query("SELECT user, host FROM mysql.user WHERE user='elearning' ORDER BY host");
  console.table(rows);

  await conn.end();
  console.log('Created/updated Workbench user successfully.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
