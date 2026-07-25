<?php
// Enregistre (ou remplace) un moyen de paiement mobile money.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in       = read_input();
$userId   = (int)($in['user_id'] ?? 0);
$provider = trim($in['provider'] ?? '');
$phone    = trim($in['account_phone'] ?? $in['phone'] ?? '');
$isDefault = !empty($in['is_default']) ? 1 : 0;

$allowed = ['moov', 'orange', 'wave'];

if ($userId <= 0) {
  json_error('user_id requis.');
}
if (!in_array($provider, $allowed, true)) {
  json_error('Opérateur invalide (moov, orange ou wave).');
}
if (strlen($phone) < 8) {
  json_error('Numéro du compte mobile money invalide.');
}

$pdo = db();

// Un seul enregistrement par opérateur et par utilisateur : on remplace.
$stmt = $pdo->prepare('SELECT id FROM payment_methods WHERE user_id = ? AND provider = ? LIMIT 1');
$stmt->execute([$userId, $provider]);
$row = $stmt->fetch();

if ($row) {
  $pdo->prepare('UPDATE payment_methods SET account_phone = ?, is_default = ? WHERE id = ?')
      ->execute([$phone, $isDefault, (int)$row['id']]);
  $id = (int)$row['id'];
} else {
  $pdo->prepare('INSERT INTO payment_methods (user_id, provider, account_phone, is_default) VALUES (?, ?, ?, ?)')
      ->execute([$userId, $provider, $phone, $isDefault]);
  $id = (int)$pdo->lastInsertId();
}

// Si celui-ci est par défaut, on retire le défaut des autres.
if ($isDefault) {
  $pdo->prepare('UPDATE payment_methods SET is_default = 0 WHERE user_id = ? AND id <> ?')
      ->execute([$userId, $id]);
}

json_response([
  'success'   => true,
  'message'   => 'Moyen de paiement enregistré.',
  'method_id' => $id,
], 201);
