-- Ajoute l'opérateur MTN Mobile Money aux moyens de paiement.
-- À importer via phpMyAdmin (onglet "Importer") après le schéma initial.

ALTER TABLE payment_methods
  MODIFY provider ENUM('moov','orange','wave','mtn') NOT NULL;

ALTER TABLE payments
  MODIFY provider ENUM('moov','orange','wave','mtn') DEFAULT NULL;
