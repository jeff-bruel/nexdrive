<?php
// Ajout d'un contact d'urgence (max 5 par utilisateur).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in     = read_input();
$userId = (int)($in['user_id'] ?? 0);
$name   = trim((string)($in['name'] ?? ''));
$phone  = trim((string)($in['phone'] ?? ''));

if ($userId <= 0) {
  json_error('user_id requis.');
}
if ($name === '' || $phone === '') {
  json_error('Nom et téléphone requis.');
}
if (!preg_match('/^[+0-9 ().-]{6,20}$/', $phone)) {
  json_error('Numéro de téléphone invalide.');
}

$pdo = db();

$count = $pdo->prepare('SELECT COUNT(*) FROM emergency_contacts WHERE user_id = ?');
$count->execute([$userId]);
if ((int)$count->fetchColumn() >= 5) {
  json_error('Maximum 5 contacts d\'urgence.', 409);
}

$pdo->prepare('INSERT INTO emergency_contacts (user_id, name, phone) VALUES (?, ?, ?)')
    ->execute([$userId, $name, $phone]);

json_response([
  'success'    => true,
  'message'    => 'Contact ajouté.',
  'contact_id' => (int)$pdo->lastInsertId(),
], 201);
