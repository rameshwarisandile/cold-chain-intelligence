import pool from '../config/database';

async function columnExists(table: string, column: string) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS c FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column]
  );
  return Number((rows as any)[0].c) > 0;
}

async function addColumn(table: string, column: string, ddl: string) {
  if (!(await columnExists(table, column))) {
    await pool.query(`ALTER TABLE ${table} ADD COLUMN ${ddl}`);
  }
}

export async function ensureExtendedSchema() {
  await addColumn('users', 'job_title', 'job_title VARCHAR(120) NULL');
  await addColumn('users', 'department', 'department VARCHAR(120) NULL');
  await addColumn('users', 'location', 'location VARCHAR(200) NULL');
  await addColumn('users', 'bio', 'bio TEXT NULL');
  await addColumn('users', 'avatar_url', 'avatar_url VARCHAR(500) NULL');
  await addColumn('alerts', 'is_read', 'is_read BOOLEAN DEFAULT FALSE');
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_alert_state (
      user_id INT NOT NULL,
      alert_key VARCHAR(160) NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      status ENUM('new','acknowledged','in_progress','resolved','dismissed') DEFAULT 'new',
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, alert_key)
    )
  `);
}
