<?php
// Vérification KYC : documents d'identité / permis / assurance à valider.
require_once __DIR__ . '/_bootstrap.php';
require_admin();

$pdo = db();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $id     = (int)($_POST['id'] ?? 0);
  $action = $_POST['action'] ?? '';

  if ($id > 0 && in_array($action, ['approve', 'reject'], true)) {
    $status = $action === 'approve' ? 'approved' : 'rejected';
    $pdo->prepare('UPDATE documents SET status = ? WHERE id = ?')->execute([$status, $id]);

    // Si tous les documents d'un utilisateur sont approuvés, marquer le profil vérifié.
    $owner = $pdo->prepare('SELECT user_id FROM documents WHERE id = ?');
    $owner->execute([$id]);
    $userId = (int)$owner->fetchColumn();
    if ($userId > 0) {
      $pending = $pdo->prepare("SELECT COUNT(*) FROM documents WHERE user_id = ? AND status <> 'approved'");
      $pending->execute([$userId]);
      $allApproved = (int)$pending->fetchColumn() === 0;
      $pdo->prepare('UPDATE users SET is_verified = ? WHERE id = ?')
          ->execute([$allApproved ? 1 : 0, $userId]);
    }
    flash_set($action === 'approve' ? 'Document approuvé.' : 'Document rejeté.');
  }
  redirect('documents.php');
}

$docs = [];
try {
  $docs = $pdo->query(
    'SELECT d.id, d.type, d.file_path, d.status, d.created_at,
            u.id AS user_id, u.full_name, u.phone
     FROM documents d JOIN users u ON u.id = d.user_id
     ORDER BY (d.status = "pending") DESC, d.created_at DESC LIMIT 200'
  )->fetchAll();
} catch (Exception $e) { $docs = []; }

function doc_type_label($t) {
  return [
    'id_card' => 'Pièce d\'identité', 'license' => 'Permis de conduire',
    'registration' => 'Carte grise', 'insurance' => 'Assurance',
  ][$t] ?? $t;
}
function doc_badge($s) {
  $map = ['pending' => 'badge-amber', 'approved' => 'badge-green', 'rejected' => 'badge-red'];
  return '<span class="badge ' . ($map[$s] ?? 'badge-gray') . '">' . e($s) . '</span>';
}

$title = 'Documents (KYC)';
$active = 'documents';
require __DIR__ . '/_header.php';
?>
<h1>Vérification des documents (KYC)</h1>
<p class="muted">Validez ou rejetez les pièces fournies par les conducteurs. Un profil est marqué « vérifié » lorsque tous ses documents sont approuvés.</p>

<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Utilisateur</th><th>Type</th><th>Fichier</th><th>Statut</th><th>Reçu le</th><th>Actions</th></tr>
    </thead>
    <tbody>
      <?php if (!$docs): ?>
        <tr><td colspan="7" class="muted">Aucun document soumis pour le moment.</td></tr>
      <?php else: foreach ($docs as $d): ?>
        <tr>
          <td><?= e($d['id']) ?></td>
          <td><?= e($d['full_name']) ?><br><span class="muted"><?= e($d['phone']) ?></span></td>
          <td><?= e(doc_type_label($d['type'])) ?></td>
          <td><?= $d['file_path'] ? '<a href="' . e($d['file_path']) . '" target="_blank" rel="noopener">Voir</a>' : '<span class="muted">—</span>' ?></td>
          <td><?= doc_badge($d['status']) ?></td>
          <td><?= e($d['created_at']) ?></td>
          <td>
            <?php if ($d['status'] !== 'approved'): ?>
              <form class="inline-form" method="post">
                <?= csrf_field() ?>
                <input type="hidden" name="id" value="<?= e($d['id']) ?>">
                <button class="btn btn-primary" name="action" value="approve" type="submit">Approuver</button>
              </form>
            <?php endif; ?>
            <?php if ($d['status'] !== 'rejected'): ?>
              <form class="inline-form" method="post">
                <?= csrf_field() ?>
                <input type="hidden" name="id" value="<?= e($d['id']) ?>">
                <button class="btn btn-danger" name="action" value="reject" type="submit">Rejeter</button>
              </form>
            <?php endif; ?>
          </td>
        </tr>
      <?php endforeach; endif; ?>
    </tbody>
  </table>
</div>
<?php require __DIR__ . '/_footer.php'; ?>
