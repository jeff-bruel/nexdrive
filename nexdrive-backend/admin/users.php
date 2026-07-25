<?php
// Gestion des utilisateurs : recherche, vérification, suppression.
require_once __DIR__ . '/_bootstrap.php';
require_admin();

$pdo = db();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $action = $_POST['action'] ?? '';
  $id     = (int)($_POST['id'] ?? 0);

  if ($id > 0 && $action === 'toggle_verify') {
    $pdo->prepare('UPDATE users SET is_verified = 1 - is_verified WHERE id = ?')->execute([$id]);
    flash_set('Statut de vérification mis à jour.');
  } elseif ($id > 0 && $action === 'delete') {
    $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
    flash_set('Utilisateur supprimé.');
  }
  redirect('users.php' . (isset($_POST['q']) && $_POST['q'] !== '' ? '?q=' . urlencode($_POST['q']) : ''));
}

$q = trim($_GET['q'] ?? '');
if ($q !== '') {
  $stmt = $pdo->prepare(
    'SELECT id, full_name, phone, email, role, is_verified, rating_avg, rating_count, created_at
     FROM users
     WHERE full_name LIKE ? OR phone LIKE ? OR email LIKE ?
     ORDER BY created_at DESC LIMIT 200'
  );
  $like = '%' . $q . '%';
  $stmt->execute([$like, $like, $like]);
} else {
  $stmt = $pdo->query(
    'SELECT id, full_name, phone, email, role, is_verified, rating_avg, rating_count, created_at
     FROM users ORDER BY created_at DESC LIMIT 200'
  );
}
$users = $stmt->fetchAll();

$title = 'Utilisateurs';
$active = 'users';
require __DIR__ . '/_header.php';
?>
<h1>Utilisateurs</h1>

<form class="toolbar" method="get">
  <input type="text" name="q" placeholder="Rechercher (nom, téléphone, e-mail)" value="<?= e($q) ?>">
  <button class="btn btn-primary" type="submit">Rechercher</button>
  <?php if ($q !== ''): ?><a class="btn btn-light" href="users.php">Réinitialiser</a><?php endif; ?>
</form>

<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Nom</th><th>Téléphone</th><th>Rôle</th><th>Note</th><th>Vérifié</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php if (!$users): ?>
        <tr><td colspan="7" class="muted">Aucun utilisateur trouvé.</td></tr>
      <?php else: foreach ($users as $u): ?>
        <tr>
          <td><?= e($u['id']) ?></td>
          <td><?= e($u['full_name']) ?><?= $u['email'] ? '<br><span class="muted">' . e($u['email']) . '</span>' : '' ?></td>
          <td><?= e($u['phone']) ?></td>
          <td><?= e($u['role']) ?></td>
          <td><?= e(number_format((float)$u['rating_avg'], 1)) ?> <span class="muted">(<?= e($u['rating_count']) ?>)</span></td>
          <td><?= $u['is_verified'] ? '<span class="badge badge-green">Oui</span>' : '<span class="badge badge-gray">Non</span>' ?></td>
          <td>
            <form class="inline-form" method="post" onsubmit="return true;">
              <?= csrf_field() ?>
              <input type="hidden" name="id" value="<?= e($u['id']) ?>">
              <input type="hidden" name="q" value="<?= e($q) ?>">
              <button class="btn btn-light" name="action" value="toggle_verify" type="submit">
                <?= $u['is_verified'] ? 'Retirer vérif.' : 'Vérifier' ?>
              </button>
            </form>
            <form class="inline-form" method="post" onsubmit="return confirm('Supprimer cet utilisateur ?');">
              <?= csrf_field() ?>
              <input type="hidden" name="id" value="<?= e($u['id']) ?>">
              <input type="hidden" name="q" value="<?= e($q) ?>">
              <button class="btn btn-danger" name="action" value="delete" type="submit">Supprimer</button>
            </form>
          </td>
        </tr>
      <?php endforeach; endif; ?>
    </tbody>
  </table>
</div>
<?php require __DIR__ . '/_footer.php'; ?>
