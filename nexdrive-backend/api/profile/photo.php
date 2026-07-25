<?php
// Téléversement de la photo de profil.
// Reçoit du multipart/form-data : user_id, photo (image).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$userId = (int)($_POST['user_id'] ?? 0);

if ($userId <= 0) {
  json_error('user_id requis.');
}
if (!isset($_FILES['photo']) || $_FILES['photo']['error'] !== UPLOAD_ERR_OK) {
  json_error('Photo manquante ou invalide.');
}

$file = $_FILES['photo'];

// Taille max 5 Mo.
if ($file['size'] > 5 * 1024 * 1024) {
  json_error('Photo trop volumineuse (5 Mo maximum).', 413);
}

// Vérifie le type MIME réel.
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime  = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$mimeToExt = [
  'image/jpeg' => 'jpg',
  'image/png'  => 'png',
  'image/webp' => 'webp',
];
if (!isset($mimeToExt[$mime])) {
  json_error('Format non supporté (JPEG, PNG ou WebP).', 415);
}
$ext = $mimeToExt[$mime];

$uploadDir = __DIR__ . '/../../uploads/photos';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
  json_error('Stockage indisponible.', 500);
}

$fileName = 'user_' . $userId . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
$destAbs  = $uploadDir . '/' . $fileName;
$destRel  = 'uploads/photos/' . $fileName;

if (!move_uploaded_file($file['tmp_name'], $destAbs)) {
  json_error('Enregistrement de la photo impossible.', 500);
}

$pdo = db();

// Supprime l'ancienne photo physique si elle existe.
$stmt = $pdo->prepare('SELECT photo FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$userId]);
$row = $stmt->fetch();
if ($row && !empty($row['photo'])) {
  $oldAbs = __DIR__ . '/../../' . $row['photo'];
  if (is_file($oldAbs)) {
    @unlink($oldAbs);
  }
}

$pdo->prepare('UPDATE users SET photo = ? WHERE id = ?')->execute([$destRel, $userId]);

json_response([
  'success'   => true,
  'message'   => 'Photo de profil mise à jour.',
  'photo'     => $destRel,
], 201);
