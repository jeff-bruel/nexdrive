<?php
// Suppression d'un moyen de paiement.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in     = read_input();
$id     = (int)($in['id'] ?? 0);
$userId = (int)($in['user_id'] ?? 0);

if ($id <= 0 || $userId <= 0) {
  json_error('id et user_id requis.');
}

$pdo  = db();
// On vérifie l'appartenance à l'utilisateur pour éviter de supprimer autrui.
$stmt = $pdo->prepare('DELETE FROM payment_methods WHERE id = ? AND user_id = ?');
$stmt->execute([$id, $userId]);

json_response([
  'success' => true,
  'message' => 'Moyen de paiement supprimé.',
]);
