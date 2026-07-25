<?php
// Modération des avis : consultation et suppression (recalcule la moyenne).
require_once __DIR__ . '/_bootstrap.php';
require_admin();

$pdo = db();

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  csrf_check();
  $id = (int)($_POST['id'] ?? 0);
  if ($id > 0 && ($_POST['action'] ?? '') === 'delete') {
    try {
      $pdo->beginTransaction();
      // Récupérer le destinataire avant suppression pour recalculer sa note.
      $r = $pdo->prepare('SELECT reviewee_id FROM reviews WHERE id = ?');
      $r->execute([$id]);
      $revieweeId = (int)$r->fetchColumn();

      $pdo->prepare('DELETE FROM reviews WHERE id = ?')->execute([$id]);

      if ($revieweeId > 0) {
        $pdo->prepare(
          'UPDATE users u
             SET u.rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.reviewee_id = u.id),
                 u.rating_avg   = (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewee_id = u.id)
           WHERE u.id = ?'
        )->execute([$revieweeId]);
      }
      $pdo->commit();
      flash_set('Avis supprimé et note recalculée.');
    } catch (Exception $e) {
      if ($pdo->inTransaction()) $pdo->rollBack();
      flash_set('Suppression impossible.', 'error');
    }
  }
  redirect('reviews.php');
}

$reviews = $pdo->query(
  'SELECT r.id, r.rating, r.comment, r.created_at,
          ru.full_name AS reviewer_name, re.full_name AS reviewee_name
   FROM reviews r
   JOIN users ru ON ru.id = r.reviewer_id
   JOIN users re ON re.id = r.reviewee_id
   ORDER BY r.created_at DESC LIMIT 200'
)->fetchAll();

$title = 'Avis';
$active = 'reviews';
require __DIR__ . '/_header.php';
?>
<h1>Modération des avis</h1>
<div class="table-wrap">
  <table>
    <thead>
      <tr><th>#</th><th>Auteur</th><th>Destinataire</th><th>Note</th><th>Commentaire</th><th>Date</th><th>Action</th></tr>
    </thead>
    <tbody>
      <?php if (!$reviews): ?>
        <tr><td colspan="7" class="muted">Aucun avis.</td></tr>
      <?php else: foreach ($reviews as $r): ?>
        <tr>
          <td><?= e($r['id']) ?></td>
          <td><?= e($r['reviewer_name']) ?></td>
          <td><?= e($r['reviewee_name']) ?></td>
          <td><?= str_repeat('★', (int)$r['rating']) . str_repeat('☆', 5 - (int)$r['rating']) ?></td>
          <td><?= $r['comment'] ? e($r['comment']) : '<span class="muted">—</span>' ?></td>
          <td><?= e($r['created_at']) ?></td>
          <td>
            <form class="inline-form" method="post" onsubmit="return confirm('Supprimer cet avis ?');">
              <?= csrf_field() ?>
              <input type="hidden" name="id" value="<?= e($r['id']) ?>">
              <button class="btn btn-danger" name="action" value="delete" type="submit">Supprimer</button>
            </form>
          </td>
        </tr>
      <?php endforeach; endif; ?>
    </tbody>
  </table>
</div>
<?php require __DIR__ . '/_footer.php'; ?>
