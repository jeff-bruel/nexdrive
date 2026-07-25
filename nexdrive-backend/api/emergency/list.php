<?php
// Liste des contacts d'urgence d'un utilisateur (bouton SOS).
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
  'SELECT id, name, phone FROM emergency_contacts WHERE user_id = ? ORDER BY id ASC'
);
$stmt->execute([$userId]);

json_response(['success' => true, 'contacts' => $stmt->fetchAll()]);
