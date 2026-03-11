const mysql = require('mysql2/promise')

async function main() {
  const connection = await mysql.createConnection({
    host: '127.0.0.1',
    user: 'root',
    password: 'Khanh2910#',
    database: 'course_service_db',
    multipleStatements: true,
  })

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS course_review_queue (
        id INT AUTO_INCREMENT PRIMARY KEY,
        course_id INT NOT NULL COMMENT 'FK toi courses',
        queue_status ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING' COMMENT 'Trang thai xu ly queue',
        submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thoi diem vao hang doi',
        processed_at TIMESTAMP NULL COMMENT 'Thoi diem duoc xu ly',
        processed_by CHAR(36) NULL COMMENT 'Admin ID xu ly',
        reject_reason TEXT COMMENT 'Ly do tu choi',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
        UNIQUE KEY uk_course_id (course_id),
        INDEX idx_queue_status (queue_status),
        INDEX idx_submitted_at (submitted_at),
        INDEX idx_processed_by (processed_by)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      COMMENT='Bang hang doi kiem duyet khoa hoc';

      INSERT INTO course_review_queue (course_id, queue_status, submitted_at)
      SELECT c.id, 'PENDING', COALESCE(c.updated_at, CURRENT_TIMESTAMP)
      FROM courses c
      LEFT JOIN course_review_queue q ON q.course_id = c.id
      WHERE c.status = 'PENDING_REVIEW' AND q.course_id IS NULL;
    `)

    const [rows] = await connection.query('SELECT COUNT(*) AS total FROM course_review_queue')
    console.log('Migration completed. queue rows:', rows[0]?.total ?? 0)
  } finally {
    await connection.end()
  }
}

main().catch((error) => {
  console.error('Migration failed:', error.message)
  process.exit(1)
})
