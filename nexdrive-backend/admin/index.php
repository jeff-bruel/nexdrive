<?php
// Tableau de bord : statistiques globales.
require_once __DIR__ . '/_bootstrap.php';
require_admin();

$pdo = db();
function stat_count($pdo, $sql) {
  try { return (int)$pdo->query($sql)->fetchColumn(); } catch (Exception $e) { return 0; }
}

$stats = [
  'Utilisateurs'        => stat_count($pdo, 'SELECT COUNT(*) FROM users'),
  'Conducteurs'         => stat_count($pdo, "SELECT COUNT(*) FROM users WHERE role IN ('driver','both')"),
  'Trajets actifs'      => stat_count($pdo, "SELECT COUNT(*) FROM rides WHERE status='active'"),
  'Réservations'        => stat_count($pdo, 'SELECT COUNT(*) FROM bookings'),
  'Avis'                => stat_count($pdo, 'SELECT COUNT(*) FROM reviews'),
  'Documents en attente'=> stat_count($pdo, "SELECT COUNT(*) FROM documents WHERE status='pending'"),
];

// Derniers inscrits
$recent = [];
try {
  $recent = $pdo->query(
    'SELECT id, full_name, phone, role, is_verified, created_at
     FROM users ORDER BY created_at DESC LIMIT 8'
  )->fetchAll();
} catch (Exception $e) { $recent = []; }

$title = 'Tableau de bord';
$active = 'dashboard';
require __DIR__ . '/_header.php';
?>
<h1>Tableau de bord</h1>

<div class="stat-grid">
  <?php foreach ($stats as $label => $num): ?>
    <div class="stat">
      <div class="num"><?= e($num) ?></div>
      <div class="lbl"><?= e($label) ?></div>
    </div>
  <?php endforeach; ?>
</div>

<h2>Derniers inscrits</h2>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Nom</th><th>Téléphone</th><th>Rôle</th><th>Vérifié</th><th>Inscrit le</th></tr>
    </thead>
    <tbody>
      <?php if (!$recent): ?>
        <tr><td colspan="6" class="muted">Aucun utilisateur.</td></tr>
      <?php else: foreach ($recent as $u): ?>
        <tr>
          <td><?= e($u['id']) ?></td>
          <td><?= e($u['full_name']) ?></td>
          <td><?= e($u['phone']) ?></td>
          <td><?= e($u['role']) ?></td>
          <td><?= $u['is_verified'] ? '<span class="badge badge-green">Oui</span>' : '<span class="badge badge-gray">Non</span>' ?></td>
          <td><?= e($u['created_at']) ?></td>
        </tr>
      <?php endforeach; endif; ?>
    </tbody>
  </table>
</div>
<?php require __DIR__ . '/_footer.php'; ?>
