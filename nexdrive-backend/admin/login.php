<?php
// Connexion à l'espace d'administration.
require_once __DIR__ . '/_bootstrap.php';

if (current_admin()) {
  redirect('index.php');
}
if (!admins_exist()) {
  redirect('setup.php');
}

$error = null;
$flash = flash_get();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $username = trim($_POST['username'] ?? '');
  $password = (string)($_POST['password'] ?? '');

  $stmt = db()->prepare('SELECT * FROM admins WHERE username = ?');
  $stmt->execute([$username]);
  $row = $stmt->fetch();

  if ($row && password_verify($password, $row['password_hash'])) {
    session_regenerate_id(true);
    $_SESSION['admin'] = [
      'id'       => (int)$row['id'],
      'username' => $row['username'],
      'role'     => $row['role'],
    ];
    redirect('index.php');
  }
  $error = 'Nom d\'utilisateur ou mot de passe incorrect.';
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Connexion — NEXDRIVE Admin</title>
<link rel="stylesheet" href="assets/style.css">
</head>
<body class="auth-body">
<div class="auth-card">
  <div class="brand center">NEX<span>DRIVE</span> <small>Admin</small></div>
  <h1>Connexion</h1>
  <?php if ($flash): ?><div class="flash flash-<?= e($flash['type']) ?>"><?= e($flash['msg']) ?></div><?php endif; ?>
  <?php if ($error): ?><div class="flash flash-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" autocomplete="off">
    <?= csrf_field() ?>
    <label>Nom d'utilisateur</label>
    <input type="text" name="username" required autofocus>
    <label>Mot de passe</label>
    <input type="password" name="password" required>
    <button class="btn btn-primary block" type="submit">Se connecter</button>
  </form>
</div>
</body>
</html>
