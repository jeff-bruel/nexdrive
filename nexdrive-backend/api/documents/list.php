<?php
// Documents KYC d'un utilisateur (avec leur statut de vérification).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$in     = read_input();
$userId = (int)($in['user_id'] ?? 0);

if ($userId <= 0) {
  json_error('user_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT id, type, file_path, status, created_at
   FROM documents WHERE user_id = ? ORDER BY created_at DESC'
);
$stmt->execute([$userId]);

json_response(['success' => true, 'documents' => $stmt->fetchAll()]);
