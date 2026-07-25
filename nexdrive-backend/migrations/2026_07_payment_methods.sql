-- ============================================================
--  Migration : moyens de paiement mobile money (Moov, Orange, Wave)
--  À importer via phpMyAdmin sur une base NEXDRIVE déjà existante.
--  (Le fichier database.sql contient déjà cette table pour les
--   nouvelles installations.)
-- ============================================================

CREATE TABLE IF NOT EXISTS payment_methods (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  provider      ENUM('moov','orange','wave') NOT NULL,
  account_phone VARCHAR(20)  NOT NULL,
  is_default    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_provider (user_id, provider),
  CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Colonne provider sur les paiements : mémorise l'opérateur mobile money
-- (Moov / Orange / Wave) choisi au moment de la réservation.
ALTER TABLE payments
  ADD COLUMN provider ENUM('moov','orange','wave') DEFAULT NULL AFTER method;

-- La colonne users.photo existe déjà dans le schéma initial. Au cas où une base
-- ancienne ne l'aurait pas, décommente la ligne ci-dessous :
-- ALTER TABLE users ADD COLUMN photo VARCHAR(255) DEFAULT NULL AFTER role;
