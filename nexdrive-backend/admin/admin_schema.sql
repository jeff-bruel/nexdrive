-- ============================================================
--  NEXDRIVE - Table des administrateurs (espace web super-admin)
--  À importer via phpMyAdmin, OU laisser admin/setup.php la créer.
-- ============================================================
CREATE TABLE IF NOT EXISTS admins (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(60)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(120) DEFAULT NULL,
  role          ENUM('superadmin','moderator') NOT NULL DEFAULT 'superadmin',
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
