<?php
// Profil complet d'un utilisateur (infos + véhicule + note moyenne).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$userId = (int)($_GET['user_id'] ?? 0);
if ($userId <= 0) {
  json_error('user_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT id, phone, full_name, email, role, photo, is_verified, rating_avg, rating_count
   FROM users WHERE id = ?'
);
$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user) {
  json_error('Utilisateur introuvable.', 404);
}

$vstmt = $pdo->prepare('SELECT brand, model, plate_number, color, seats FROM vehicles WHERE user_id = ? LIMIT 1');
$vstmt->execute([$userId]);
$vehicle = $vstmt->fetch() ?: null;

json_response([
  'success' => true,
  'user' => [
    'id'           => (int)$user['id'],
    'full_name'    => $user['full_name'],
    'email'        => $user['email'],
    'phone'        => $user['phone'],
    'role'         => $user['role'],
    'photo'        => $user['photo'],
    'is_verified'  => (int)$user['is_verified'],
    'rating_avg'   => (float)$user['rating_avg'],
    'rating_count' => (int)$user['rating_count'],
  ],
  'vehicle' => $vehicle,
]);
