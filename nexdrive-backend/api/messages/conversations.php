<?php
// Liste des conversations de l'utilisateur courant : un aperçu par interlocuteur
// avec le dernier message échangé et le nombre de messages non lus.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$in     = read_input();
$userId = (int)($in['user_id'] ?? 0);

if ($userId <= 0) {
  json_error('user_id requis.');
}

$pdo = db();

// Interlocuteur = l'autre partie de chaque message impliquant l'utilisateur.
// On agrège par interlocuteur pour ne garder que le dernier message.
$stmt = $pdo->prepare(
  "SELECT
     other.id                                   AS other_id,
     other.full_name                            AS other_name,
     other.photo                                AS other_photo,
     last.content                               AS last_content,
     last.created_at                            AS last_time,
     (SELECT COUNT(*) FROM messages m2
        WHERE m2.receiver_id = :uid
          AND m2.sender_id   = other.id
          AND m2.read_at IS NULL)               AS unread_count
   FROM (
     SELECT
       CASE WHEN sender_id = :uid THEN receiver_id ELSE sender_id END AS peer_id,
       MAX(id) AS last_id
     FROM messages
     WHERE sender_id = :uid OR receiver_id = :uid
     GROUP BY peer_id
   ) conv
   JOIN messages last ON last.id = conv.last_id
   JOIN users other   ON other.id = conv.peer_id
   ORDER BY last.created_at DESC
   LIMIT 100"
);
$stmt->execute([':uid' => $userId]);

json_response(['success' => true, 'conversations' => $stmt->fetchAll()]);
