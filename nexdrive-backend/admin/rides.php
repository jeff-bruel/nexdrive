<?php
// Gestion des trajets : consultation et annulation.
require_once __DIR__ . '/_bootstrap.php';
require_admin();

$pdo = db();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $id = (int)($_POST['id'] ?? 0);
  if ($id > 0 && ($_POST['action'] ?? '') === 'cancel') {
    $pdo->prepare("UPDATE rides SET status='cancelled' WHERE id = ?")->execute([$id]);
    flash_set('Trajet annulé.');
  }
  redirect('rides.php');
}

$rides = $pdo->query(
  "SELECT r.id, r.departure, r.destination, r.ride_date, r.ride_time, r.price,
          r.seats_available, r.status, u.full_name AS driver_name
   FROM rides r JOIN users u ON u.id = r.driver_id
   ORDER BY r.ride_date DESC, r.ride_time DESC LIMIT 200"
)->fetchAll();

function ride_badge($status) {
  $map = [
    'active'    => 'badge-green', 'full' => 'badge-amber',
    'completed' => 'badge-gray',  'cancelled' => 'badge-red',
  ];
  $cls = $map[$status] ?? 'badge-gray';
  return '<span class="badge ' . $cls . '">' . e($status) . '</span>';
}

$title = 'Trajets';
$active = 'rides';
require __DIR__ . '/_header.php';
?>
<h1>Trajets</h1>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Conducteur</th><th>Itinéraire</th><th>Date</th><th>Prix</th><th>Places</th><th>Statut</th><th>Action</th></tr>
    </thead>
    <tbody>
      <?php if (!$rides): ?>
        <tr><td colspan="8" class="muted">Aucun trajet.</td></tr>
      <?php else: foreach ($rides as $r): ?>
        <tr>
          <td><?= e($r['id']) ?></td>
          <td><?= e($r['driver_name']) ?></td>
          <td><?= e($r['departure']) ?> → <?= e($r['destination']) ?></td>
          <td><?= e($r['ride_date']) ?> <?= e(substr((string)$r['ride_time'], 0, 5)) ?></td>
          <td><?= e(number_format((float)$r['price'], 0)) ?></td>
          <td><?= e($r['seats_available']) ?></td>
          <td><?= ride_badge($r['status']) ?></td>
          <td>
            <?php if (in_array($r['status'], ['active', 'full'], true)): ?>
              <form class="inline-form" method="post" onsubmit="return confirm('Annuler ce trajet ?');">
                <?= csrf_field() ?>
                <input type="hidden" name="id" value="<?= e($r['id']) ?>">
                <button class="btn btn-danger" name="action" value="cancel" type="submit">Annuler</button>
              </form>
            <?php else: ?>
              <span class="muted">—</span>
            <?php endif; ?>
          </td>
        </tr>
      <?php endforeach; endif; ?>
    </tbody>
  </table>
</div>
<?php require __DIR__ . '/_footer.php'; ?>
