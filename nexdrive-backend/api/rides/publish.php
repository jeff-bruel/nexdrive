<?php
// Publication d'un trajet par un conducteur.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in = read_input();
$driverId    = (int)($in['driver_id'] ?? 0);
$departure   = trim($in['departure'] ?? '');
$destination = trim($in['destination'] ?? '');
$date        = trim($in['date'] ?? $in['ride_date'] ?? '');
$time        = trim($in['time'] ?? $in['ride_time'] ?? '');
$price       = (float)($in['price'] ?? 0);
$seats       = (int)($in['seats'] ?? $in['seatsAvailable'] ?? 1);

if ($driverId <= 0 || $departure === '' || $destination === '' || $date === '' || $time === '') {
  json_error('Champs obligatoires manquants (conducteur, départ, destination, date, heure).');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'INSERT INTO rides (driver_id, departure, destination, ride_date, ride_time, price, seats_available)
   VALUES (?, ?, ?, ?, ?, ?, ?)'
);
$stmt->execute([$driverId, $departure, $destination, $date, $time, $price, $seats]);

json_response([
  'success' => true,
  'message' => 'Trajet publié.',
  'ride_id' => (int)$pdo->lastInsertId(),
], 201);
