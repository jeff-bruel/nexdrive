<?php
// Connexion par numéro de téléphone.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in = read_input();
$phone    = trim($in['phone'] ?? '');
$password = (string)($in['password'] ?? '');

if ($phone === '' || $password === '') {
  json_error('Téléphone et mot de passe requis.');
}

$pdo  = db();
$stmt = $pdo->prepare('SELECT * FROM users WHERE phone = ?');
$stmt->execute([$phone]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
  json_error('Numéro ou mot de passe incorrect.', 401);
}

$token = bin2hex(random_bytes(32));
$pdo->prepare('UPDATE users SET api_token = ? WHERE id = ?')->execute([$token, $user['id']]);

json_response([
  'success' => true,
  'token'   => $token,
  'user'    => [
    'id'         => (int)$user['id'],
    'full_name'  => $user['full_name'],
    'phone'      => $user['phone'],
    'role'       => $user['role'],
    'rating_avg' => (float)$user['rating_avg'],
  ],
]);
