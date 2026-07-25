<?php
// Création du PREMIER super-administrateur. Se désactive une fois qu'un admin existe.
// Crée aussi la table `admins` si elle n'existe pas encore.
require_once __DIR__ . '/_bootstrap.php';

$pdo = db();
$pdo->exec(
  "CREATE TABLE IF NOT EXISTS admins (
     id INT AUTO_INCREMENT PRIMARY KEY,
     username VARCHAR(60) NOT NULL UNIQUE,
     password_hash VARCHAR(255) NOT NULL,
     full_name VARCHAR(120) DEFAULT NULL,
     role ENUM('superadmin','moderator') NOT NULL DEFAULT 'superadmin',
     created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
   ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
);

$alreadyConfigured = admins_exist();
$error = null;

if (!$alreadyConfigured && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $username = trim($_POST['username'] ?? '');
  $fullName = trim($_POST['full_name'] ?? '');
  $password = (string)($_POST['password'] ?? '');
  $confirm  = (string)($_POST['confirm'] ?? '');

  if (strlen($username) < 3) {
    $error = 'Le nom d\'utilisateur doit contenir au moins 3 caractères.';
  } elseif (strlen($password) < 8) {
    $error = 'Le mot de passe doit contenir au moins 8 caractères.';
  } elseif ($password !== $confirm) {
    $error = 'Les mots de passe ne correspondent pas.';
  } else {
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare(
      'INSERT INTO admins (username, password_hash, full_name, role) VALUES (?, ?, ?, "superadmin")'
    );
    $stmt->execute([$username, $hash, $fullName !== '' ? $fullName : null]);
    flash_set('Super-administrateur créé. Connectez-vous.', 'success');
    redirect('login.php');
  }
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Configuration — NEXDRIVE Admin</title>
<link rel="stylesheet" href="assets/style.css">
</head>
<body class="auth-body">
<div class="auth-card">
  <div class="brand center">NEX<span>DRIVE</span> <small>Admin</small></div>
  <?php if ($alreadyConfigured): ?>
    <p class="muted center">L'espace d'administration est déjà configuré.</p>
    <a class="btn btn-primary block" href="login.php">Aller à la connexion</a>
  <?php else: ?>
    <h1>Créer le super-administrateur</h1>
    <p class="muted">Cette page ne s'affiche qu'une seule fois, tant qu'aucun admin n'existe.</p>
    <?php if ($error): ?><div class="flash flash-error"><?= e($error) ?></div><?php endif; ?>
    <form method="post" autocomplete="off">
      <?= csrf_field() ?>
      <label>Nom d'utilisateur</label>
      <input type="text" name="username" required>
      <label>Nom complet (facultatif)</label>
      <input type="text" name="full_name">
      <label>Mot de passe (8 caractères min.)</label>
      <input type="password" name="password" required>
      <label>Confirmer le mot de passe</label>
      <input type="password" name="confirm" required>
      <button class="btn btn-primary block" type="submit">Créer le compte</button>
    </form>
  <?php endif; ?>
</div>
</body>
</html>
