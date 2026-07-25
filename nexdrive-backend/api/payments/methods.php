<?php
// Liste des moyens de paiement mobile money d'un utilisateur.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('GET');

$userId = (int)($_GET['user_id'] ?? 0);
if ($userId <= 0) {
  json_error('user_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT id, provider, account_phone, is_default, created_at
   FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC, created_at DESC'
);
$stmt->execute([$userId]);

json_response([
  'success' => true,
  'methods' => $stmt->fetchAll(),
]);
