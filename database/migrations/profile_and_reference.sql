-- Additive schema updates. Does not replace existing shipment or telemetry tables.

ALTER TABLE users
  ADD COLUMN job_title VARCHAR(120) NULL,
  ADD COLUMN department VARCHAR(120) NULL,
  ADD COLUMN location VARCHAR(200) NULL,
  ADD COLUMN bio TEXT NULL,
  ADD COLUMN avatar_url VARCHAR(500) NULL;

ALTER TABLE alerts
  ADD COLUMN is_read BOOLEAN DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS user_alert_state (
  user_id INT NOT NULL,
  alert_key VARCHAR(160) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  status ENUM('new','acknowledged','in_progress','resolved','dismissed') DEFAULT 'new',
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, alert_key),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
