<?php
// Téléversement d'un document KYC (pièce d'identité, permis, carte grise, assurance).
// Reçoit du multipart/form-data : user_id, type, file (image).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$userId = (int)($_POST['user_id'] ?? 0);
$type   = $_POST['type'] ?? '';

$allowedTypes = ['id_card', 'license', 'registration', 'insurance'];

if ($userId <= 0) {
  json_error('user_id requis.');
}
if (!in_array($type, $allowedTypes, true)) {
  json_error('Type de document invalide.');
}
if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
  json_error('Fichier manquant ou invalide.');
}

$file = $_FILES['file'];

// Taille max 5 Mo.
if ($file['size'] > 5 * 1024 * 1024) {
  json_error('Fichier trop volumineux (5 Mo maximum).', 413);
}

// Vérifie le type MIME réel (pas seulement l'extension fournie).
$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mime  = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

$mimeToExt = [
  'image/jpeg' => 'jpg',
  'image/png'  => 'png',
  'image/webp' => 'webp',
  'application/pdf' => 'pdf',
];
if (!isset($mimeToExt[$mime])) {
  json_error('Format non supporté (JPEG, PNG, WebP ou PDF).', 415);
}
$ext = $mimeToExt[$mime];

// Dossier de stockage.
$uploadDir = __DIR__ . '/../../uploads/documents';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true) && !is_dir($uploadDir)) {
  json_error('Stockage indisponible.', 500);
}

$fileName = 'doc_' . $userId . '_' . $type . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
$destAbs  = $uploadDir . '/' . $fileName;
$destRel  = 'uploads/documents/' . $fileName; // chemin relatif servi par le web

if (!move_uploaded_file($file['tmp_name'], $destAbs)) {
  json_error('Enregistrement du fichier impossible.', 500);
}

$pdo = db();

// Un seul document par type et par utilisateur : on remplace l'ancien (repasse en "pending").
$existing = $pdo->prepare('SELECT id, file_path FROM documents WHERE user_id = ? AND type = ? LIMIT 1');
$existing->execute([$userId, $type]);
$row = $existing->fetch();

if ($row) {
  // Supprime l'ancien fichier physique s'il existe.
  $oldAbs = __DIR__ . '/../../' . ($row['file_path'] ?? '');
  if ($row['file_path'] && is_file($oldAbs)) {
    @unlink($oldAbs);
  }
  $pdo->prepare("UPDATE documents SET file_path = ?, status = 'pending', created_at = NOW() WHERE id = ?")
      ->execute([$destRel, (int)$row['id']]);
  $docId = (int)$row['id'];
} else {
  $pdo->prepare("INSERT INTO documents (user_id, type, file_path, status) VALUES (?, ?, ?, 'pending')")
      ->execute([$userId, $type, $destRel]);
  $docId = (int)$pdo->lastInsertId();
}

json_response([
  'success'     => true,
  'message'     => 'Document envoyé. Il sera vérifié par notre équipe.',
  'document_id' => $docId,
  'file_path'   => $destRel,
], 201);
