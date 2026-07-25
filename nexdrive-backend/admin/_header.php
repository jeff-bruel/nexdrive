<?php
// Partiel : en-tête + navigation. Attend $title et $active.
$admin = current_admin();
$flash = flash_get();
?>
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title ?? 'Admin') ?> — NEXDRIVE</title>
<link rel="stylesheet" href="assets/style.css">
</head>
<body>
<header class="topbar">
  <div class="brand">NEX<span>DRIVE</span> <small>Admin</small></div>
  <nav class="mainnav">
    <a href="index.php" class="<?= ($active ?? '') === 'dashboard' ? 'active' : '' ?>">Tableau de bord</a>
    <a href="users.php" class="<?= ($active ?? '') === 'users' ? 'active' : '' ?>">Utilisateurs</a>
    <a href="rides.php" class="<?= ($active ?? '') === 'rides' ? 'active' : '' ?>">Trajets</a>
    <a href="documents.php" class="<?= ($active ?? '') === 'documents' ? 'active' : '' ?>">Documents (KYC)</a>
    <a href="reviews.php" class="<?= ($active ?? '') === 'reviews' ? 'active' : '' ?>">Avis</a>
  </nav>
  <div class="account">
    <span class="who"><?= e($admin['username'] ?? '') ?> · <?= e($admin['role'] ?? '') ?></span>
    <a href="logout.php" class="logout">Déconnexion</a>
  </div>
</header>
<main class="content">
<?php if ($flash): ?>
  <div class="flash flash-<?= e($flash['type']) ?>"><?= e($flash['msg']) ?></div>
<?php endif; ?>
