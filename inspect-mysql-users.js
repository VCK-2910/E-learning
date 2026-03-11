const mysql = require('mysql2/promise');

async function main() {
  const conn = await mysql.createConnection({
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: 'Khanh2910#',
  });

  const [rows] = await conn.query(
    "SELECT user, host, plugin FROM mysql.user WHERE user IN ('root','elearning','dev','appuser') ORDER BY user, host"
  );
  console.table(rows);

  await conn.end();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
