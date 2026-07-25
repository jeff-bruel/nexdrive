<?php
// Avis reçus par un utilisateur + sa note moyenne et son nombre d'avis.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$in     = read_input();
$userId = (int)($in['user_id'] ?? 0);

if ($userId <= 0) {
  json_error('user_id requis.');
}

$pdo = db();

// Note moyenne + compteur (source de vérité : table users).
$u = $pdo->prepare('SELECT rating_avg, rating_count FROM users WHERE id = ?');
$u->execute([$userId]);
$stats = $u->fetch();

if (!$stats) {
  json_error('Utilisateur introuvable.', 404);
}

// Liste des avis reçus, avec le nom de l'auteur.
$stmt = $pdo->prepare(
  'SELECT r.id, r.ride_id, r.rating, r.comment, r.created_at,
          r.reviewer_id, au.full_name AS reviewer_name
   FROM reviews r
   JOIN users au ON au.id = r.reviewer_id
   WHERE r.reviewee_id = ?
   ORDER BY r.created_at DESC
   LIMIT 100'
);
$stmt->execute([$userId]);

json_response([
  'success'      => true,
  'rating_avg'   => (float)$stats['rating_avg'],
  'rating_count' => (int)$stats['rating_count'],
  'reviews'      => $stmt->fetchAll(),
]);
