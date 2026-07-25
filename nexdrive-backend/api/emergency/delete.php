<?php
// Suppression d'un contact d'urgence (vérifie l'appartenance à l'utilisateur).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in        = read_input();
$userId    = (int)($in['user_id'] ?? 0);
$contactId = (int)($in['contact_id'] ?? 0);

if ($userId <= 0 || $contactId <= 0) {
  json_error('user_id et contact_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare('DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?');
$stmt->execute([$contactId, $userId]);

if ($stmt->rowCount() === 0) {
  json_error('Contact introuvable.', 404);
}

json_response(['success' => true, 'message' => 'Contact supprimé.']);
