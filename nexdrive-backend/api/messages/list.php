<?php
// Fil d'une conversation entre l'utilisateur courant et un interlocuteur.
// Marque au passage comme lus les messages reçus par l'utilisateur courant.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$in      = read_input();
$userId  = (int)($in['user_id'] ?? 0);
$otherId = (int)($in['other_id'] ?? 0);

if ($userId <= 0 || $otherId <= 0) {
  json_error('user_id et other_id requis.');
}

$pdo = db();

// Marquer comme lus les messages reçus par l'utilisateur courant.
$pdo->prepare(
  'UPDATE messages SET read_at = NOW()
   WHERE receiver_id = ? AND sender_id = ? AND read_at IS NULL'
)->execute([$userId, $otherId]);

// Récupérer le fil (dans les deux sens), ordre chronologique.
$stmt = $pdo->prepare(
  'SELECT id, ride_id, sender_id, receiver_id, content, read_at, created_at
   FROM messages
   WHERE (sender_id = ? AND receiver_id = ?)
      OR (sender_id = ? AND receiver_id = ?)
   ORDER BY created_at ASC
   LIMIT 500'
);
$stmt->execute([$userId, $otherId, $otherId, $userId]);

json_response(['success' => true, 'messages' => $stmt->fetchAll()]);
