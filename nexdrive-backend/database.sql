-- ============================================================
--  NEXDRIVE - Base de données (MySQL / MariaDB)
--  Application de covoiturage - schéma initial (mobile)
--  Authentification par NUMÉRO DE TÉLÉPHONE.
--
--  Sur cPanel : crée une base + un utilisateur (MySQL Databases),
--  puis importe ce fichier via phpMyAdmin (onglet "Importer").
-- ============================================================

SET NAMES utf8mb4;
SET foreign_key_checks = 0;

-- ---------- Utilisateurs ----------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  phone         VARCHAR(20)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) DEFAULT NULL,
  role          ENUM('passenger','driver','both') NOT NULL DEFAULT 'passenger',
  photo         VARCHAR(255) DEFAULT NULL,
  is_verified   TINYINT(1)   NOT NULL DEFAULT 0,
  rating_avg    DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  rating_count  INT          NOT NULL DEFAULT 0,
  api_token     VARCHAR(80)  DEFAULT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Profil conducteur ----------
CREATE TABLE IF NOT EXISTS driver_profiles (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  license_number VARCHAR(60) DEFAULT NULL,
  verified       TINYINT(1)  NOT NULL DEFAULT 0,
  created_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_driver_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Véhicules ----------
CREATE TABLE IF NOT EXISTS vehicles (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  brand        VARCHAR(60)  DEFAULT NULL,
  model        VARCHAR(60)  DEFAULT NULL,
  plate_number VARCHAR(20)  DEFAULT NULL,
  color        VARCHAR(30)  DEFAULT NULL,
  seats        TINYINT      NOT NULL DEFAULT 4,
  photo        VARCHAR(255) DEFAULT NULL,
  CONSTRAINT fk_vehicle_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Trajets publiés (conducteur) ----------
CREATE TABLE IF NOT EXISTS rides (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  driver_id       INT NOT NULL,
  departure       VARCHAR(120) NOT NULL,
  destination     VARCHAR(120) NOT NULL,
  ride_date       DATE  NOT NULL,
  ride_time       TIME  NOT NULL,
  price           DECIMAL(8,2) NOT NULL DEFAULT 0,
  seats_available TINYINT NOT NULL DEFAULT 1,
  status          ENUM('active','full','completed','cancelled') NOT NULL DEFAULT 'active',
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ride_driver FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Demandes de trajet (passager) ----------
CREATE TABLE IF NOT EXISTS ride_requests (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  passenger_id  INT NOT NULL,
  driver_id     INT DEFAULT NULL,
  departure     VARCHAR(120) NOT NULL,
  destination   VARCHAR(120) NOT NULL,
  req_date      DATE NOT NULL,
  req_time      TIME DEFAULT NULL,
  passengers    TINYINT NOT NULL DEFAULT 1,
  notes         TEXT DEFAULT NULL,
  status        ENUM('pending','accepted','cancelled','completed') NOT NULL DEFAULT 'pending',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_req_passenger FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Réservations ----------
CREATE TABLE IF NOT EXISTS bookings (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  ride_id      INT NOT NULL,
  passenger_id INT NOT NULL,
  seats        TINYINT NOT NULL DEFAULT 1,
  status       ENUM('pending','confirmed','cancelled') NOT NULL DEFAULT 'confirmed',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_booking_ride FOREIGN KEY (ride_id) REFERENCES rides(id) ON DELETE CASCADE,
  CONSTRAINT fk_booking_passenger FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Paiements (escrow / commission) ----------
CREATE TABLE IF NOT EXISTS payments (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  booking_id INT NOT NULL,
  amount     DECIMAL(8,2) NOT NULL,
  commission DECIMAL(8,2) NOT NULL DEFAULT 0,
  method     ENUM('card','wallet','mobile_money') NOT NULL DEFAULT 'card',
  provider   ENUM('moov','orange','wave','mtn') DEFAULT NULL,
  status     ENUM('held','released','refunded','failed') NOT NULL DEFAULT 'held',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Avis / notation ----------
CREATE TABLE IF NOT EXISTS reviews (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  ride_id     INT DEFAULT NULL,
  reviewer_id INT NOT NULL,
  reviewee_id INT NOT NULL,
  rating      TINYINT NOT NULL,
  comment     TEXT DEFAULT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_review_reviewer FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_review_reviewee FOREIGN KEY (reviewee_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Messagerie interne ----------
CREATE TABLE IF NOT EXISTS messages (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  ride_id     INT DEFAULT NULL,
  sender_id   INT NOT NULL,
  receiver_id INT NOT NULL,
  content     TEXT NOT NULL,
  read_at     TIMESTAMP NULL DEFAULT NULL,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_receiver FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Documents (vérification identité / permis / assurance) ----------
CREATE TABLE IF NOT EXISTS documents (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  type       ENUM('id_card','license','registration','insurance') NOT NULL,
  file_path  VARCHAR(255) NOT NULL,
  status     ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_doc_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Contacts d'urgence (bouton SOS) ----------
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  name    VARCHAR(120) NOT NULL,
  phone   VARCHAR(20)  NOT NULL,
  CONSTRAINT fk_emergency_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- Moyens de paiement mobile money (Moov, Orange, Wave, MTN) ----------
CREATE TABLE IF NOT EXISTS payment_methods (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT NOT NULL,
  provider      ENUM('moov','orange','wave','mtn') NOT NULL,
  account_phone VARCHAR(20)  NOT NULL,
  is_default    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_provider (user_id, provider),
  CONSTRAINT fk_pm_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Index utiles pour la recherche de trajets
CREATE INDEX idx_rides_search ON rides (departure, destination, ride_date, status);
CREATE INDEX idx_requests_status ON ride_requests (status);

SET foreign_key_checks = 1;
