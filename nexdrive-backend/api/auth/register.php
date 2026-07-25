<?php
// Inscription par numéro de téléphone.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in = read_input();
$phone    = trim($in['phone'] ?? '');
$password = (string)($in['password'] ?? '');
$fullName = trim($in['full_name'] ?? $in['name'] ?? '');
$email    = trim($in['email'] ?? '');
$email    = $email !== '' ? $email : null;
$role     = in_array(($in['role'] ?? ''), ['passenger', 'driver', 'both'], true) ? $in['role'] : 'passenger';

if ($phone === '' || $password === '' || $fullName === '') {
  json_error('Téléphone, nom et mot de passe sont obligatoires.');
}
if (strlen($password) < 6) {
  json_error('Le mot de passe doit contenir au moins 6 caractères.');
}

$pdo = db();

$stmt = $pdo->prepare('SELECT id FROM users WHERE phone = ?');
$stmt->execute([$phone]);
if ($stmt->fetch()) {
  json_error('Ce numéro de téléphone est déjà utilisé.', 409);
}

$hash  = password_hash($password, PASSWORD_DEFAULT);
$token = bin2hex(random_bytes(32));

$stmt = $pdo->prepare(
  'INSERT INTO users (phone, password_hash, full_name, email, role, api_token)
   VALUES (?, ?, ?, ?, ?, ?)'
);
$stmt->execute([$phone, $hash, $fullName, $email, $role, $token]);
$userId = (int)$pdo->lastInsertId();

// Infos conducteur + véhicule
if ($role === 'driver' || $role === 'both') {
  $license = trim($in['license_number'] ?? '');
  $pdo->prepare('INSERT INTO driver_profiles (user_id, license_number) VALUES (?, ?)')
      ->execute([$userId, $license]);

  if (!empty($in['brand']) || !empty($in['plate_number'])) {
    $seats = (int)($in['seats'] ?? $in['seatsAvailable'] ?? 4);
    $pdo->prepare('INSERT INTO vehicles (user_id, brand, model, plate_number, seats) VALUES (?, ?, ?, ?, ?)')
        ->execute([$userId, $in['brand'] ?? '', $in['model'] ?? '', $in['plate_number'] ?? '', $seats]);
  }
}

json_response([
  'success' => true,
  'token'   => $token,
  'user'    => ['id' => $userId, 'full_name' => $fullName, 'phone' => $phone, 'role' => $role],
], 201);
