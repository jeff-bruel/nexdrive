<?php
// Dépôt d'un avis (notation bidirectionnelle conducteur ↔ passager).
// Recalcule la note moyenne et le nombre d'avis de l'utilisateur noté.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in         = read_input();
$reviewerId = (int)($in['reviewer_id'] ?? 0);
$revieweeId = (int)($in['reviewee_id'] ?? 0);
$rideId     = isset($in['ride_id']) && $in['ride_id'] !== '' ? (int)$in['ride_id'] : null;
$rating     = (int)($in['rating'] ?? 0);
$comment    = trim((string)($in['comment'] ?? ''));

if ($reviewerId <= 0 || $revieweeId <= 0) {
  json_error('reviewer_id et reviewee_id requis.');
}
if ($reviewerId === $revieweeId) {
  json_error('Impossible de se noter soi-même.');
}
if ($rating < 1 || $rating > 5) {
  json_error('La note doit être comprise entre 1 et 5.');
}
if (mb_strlen($comment) > 1000) {
  json_error('Commentaire trop long (1000 caractères maximum).');
}

$pdo = db();

try {
  $pdo->beginTransaction();

  // Anti-doublon : un seul avis par (auteur, destinataire, trajet).
  if ($rideId !== null) {
    $dup = $pdo->prepare(
      'SELECT id FROM reviews
       WHERE reviewer_id = ? AND reviewee_id = ? AND ride_id = ? LIMIT 1'
    );
    $dup->execute([$reviewerId, $revieweeId, $rideId]);
    if ($dup->fetch()) {
      $pdo->rollBack();
      json_error('Vous avez déjà noté cet utilisateur pour ce trajet.', 409);
    }
  }

  $pdo->prepare(
    'INSERT INTO reviews (ride_id, reviewer_id, reviewee_id, rating, comment)
     VALUES (?, ?, ?, ?, ?)'
  )->execute([$rideId, $reviewerId, $revieweeId, $rating, $comment !== '' ? $comment : null]);

  // Recalcul de la moyenne et du compteur du destinataire.
  $pdo->prepare(
    'UPDATE users u
       SET u.rating_count = (SELECT COUNT(*) FROM reviews r WHERE r.reviewee_id = u.id),
           u.rating_avg   = (SELECT COALESCE(AVG(r.rating), 0) FROM reviews r WHERE r.reviewee_id = u.id)
     WHERE u.id = ?'
  )->execute([$revieweeId]);

  $pdo->commit();

  json_response(['success' => true, 'message' => 'Merci pour votre avis !'], 201);
} catch (Exception $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  json_error('Enregistrement de l\'avis impossible.', 500);
}
