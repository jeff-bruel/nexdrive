<?php
// ============================================================
//  Connexion à la base de données (PDO)
//
//  ⚠️ À RENSEIGNER depuis cPanel > "MySQL Databases".
//  Sur cPanel les noms sont préfixés par ton compte, ex :
//     electroe_nexdrive (base) / electroe_admin (utilisateur)
// ============================================================

define('DB_HOST', 'localhost');
define('DB_NAME', 'electroe_nexdrive');   // <-- nom de ta base
define('DB_USER', 'electroe_nexdrive');   // <-- utilisateur MySQL
define('DB_PASS', 'MOT_DE_PASSE_DB');     // <-- mot de passe MySQL
define('DB_CHARSET', 'utf8mb4');

function db() {
  static $pdo = null;
  if ($pdo === null) {
    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . DB_CHARSET;
    try {
      $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
      ]);
    } catch (PDOException $e) {
      http_response_code(500);
      header('Content-Type: application/json');
      echo json_encode(['success' => false, 'message' => 'Connexion base de données échouée.']);
      exit;
    }
  }
  return $pdo;
}
