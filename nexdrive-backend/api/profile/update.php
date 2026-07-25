<?php
// Mise à jour du profil utilisateur (nom, e-mail, téléphone) + véhicule (conducteur).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in       = read_input();
$userId   = (int)($in['user_id'] ?? 0);
$fullName = trim($in['full_name'] ?? $in['name'] ?? '');
$email    = trim($in['email'] ?? '');
$email    = $email !== '' ? $email : null;
$phone    = trim($in['phone'] ?? '');

if ($userId <= 0) {
  json_error('user_id requis.');
}
if ($fullName === '') {
  json_error('Le nom est obligatoire.');
}

$pdo = db();

// Met à jour les informations de base.
if ($phone !== '') {
  $pdo->prepare('UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?')
      ->execute([$fullName, $email, $phone, $userId]);
} else {
  $pdo->prepare('UPDATE users SET full_name = ?, email = ? WHERE id = ?')
      ->execute([$fullName, $email, $userId]);
}

// Véhicule (conducteur) : on met à jour ou on crée la ligne si des infos sont fournies.
$car   = trim($in['car'] ?? '');
$plate = trim($in['plate'] ?? $in['plate_number'] ?? '');
if ($car !== '' || $plate !== '') {
  $stmt = $pdo->prepare('SELECT id FROM vehicles WHERE user_id = ? LIMIT 1');
  $stmt->execute([$userId]);
  $vehicle = $stmt->fetch();
  if ($vehicle) {
    $pdo->prepare('UPDATE vehicles SET brand = ?, plate_number = ? WHERE id = ?')
        ->execute([$car, $plate, (int)$vehicle['id']]);
  } else {
    $pdo->prepare('INSERT INTO vehicles (user_id, brand, plate_number) VALUES (?, ?, ?)')
        ->execute([$userId, $car, $plate]);
  }
}

json_response([
  'success' => true,
  'message' => 'Profil mis à jour.',
]);
