<?php
// Création d'une demande de trajet par un passager.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in          = read_input();
$passengerId = (int)($in['passenger_id'] ?? 0);
$departure   = trim($in['departure'] ?? '');
$destination = trim($in['destination'] ?? '');
$date        = trim($in['date'] ?? $in['req_date'] ?? '');
$time        = trim($in['time'] ?? $in['req_time'] ?? '');
$passengers  = max(1, (int)($in['passengers'] ?? 1));
$notes       = trim($in['notes'] ?? '');

if ($passengerId <= 0 || $departure === '' || $destination === '' || $date === '') {
  json_error('Champs obligatoires manquants (passager, départ, destination, date).');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'INSERT INTO ride_requests (passenger_id, departure, destination, req_date, req_time, passengers, notes)
   VALUES (?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([$passengerId, $departure, $destination, $date, ($time !== '' ? $time : null), $passengers, $notes]);

json_response([
  'success'    => true,
  'message'    => 'Demande envoyée.',
  'request_id' => (int)$pdo->lastInsertId(),
], 201);
