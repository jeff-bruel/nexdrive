<?php
// Envoi d'un message dans la messagerie interne (conducteur ↔ passager).
// Inclut une modération automatique : blocage des échanges de coordonnées
// (numéros de téléphone / e-mails) visant à contourner la plateforme.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in         = read_input();
$senderId   = (int)($in['sender_id'] ?? 0);
$receiverId = (int)($in['receiver_id'] ?? 0);
$rideId     = isset($in['ride_id']) && $in['ride_id'] !== '' ? (int)$in['ride_id'] : null;
$content    = trim((string)($in['content'] ?? ''));

if ($senderId <= 0 || $receiverId <= 0) {
  json_error('sender_id et receiver_id requis.');
}
if ($senderId === $receiverId) {
  json_error('Impossible de s\'envoyer un message à soi-même.');
}
if ($content === '') {
  json_error('Le message est vide.');
}
if (mb_strlen($content) > 2000) {
  json_error('Message trop long (2000 caractères maximum).');
}

// --- Modération automatique des coordonnées ---
// Détecte les numéros de téléphone (8 chiffres ou plus, éventuellement espacés
// ou séparés) et les adresses e-mail.
function contains_contact_info($text) {
  if (preg_match('/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i', $text)) {
    return true;
  }
  // Suite d'au moins 8 chiffres, en tolérant espaces, points, tirets, +, ()
  $digits = preg_replace('/[\s().+-]/', '', $text);
  if (preg_match('/\d{8,}/', $digits)) {
    return true;
  }
  return false;
}

if (contains_contact_info($content)) {
  json_error(
    'Message bloqué : le partage de numéro de téléphone ou d\'e-mail n\'est pas '
    . 'autorisé. Merci de rester sur la messagerie NEXDRIVE.',
    422
  );
}

$pdo  = db();
$stmt = $pdo->prepare(
  'INSERT INTO messages (ride_id, sender_id, receiver_id, content)
   VALUES (?, ?, ?, ?)'
);
$stmt->execute([$rideId, $senderId, $receiverId, $content]);
$messageId = (int)$pdo->lastInsertId();

json_response([
  'success'    => true,
  'message'    => 'Message envoyé.',
  'message_id' => $messageId,
], 201);
