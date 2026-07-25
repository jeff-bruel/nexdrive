<?php
// Liste des trajets publiés par un conducteur.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$driverId = (int)($_GET['driver_id'] ?? 0);
if ($driverId <= 0) {
  json_error('driver_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT id, departure, destination, ride_date, ride_time, price, seats_available, status, created_at
   FROM rides WHERE driver_id = ? ORDER BY ride_date DESC, ride_time DESC'
);
$stmt->execute([$driverId]);

json_response(['success' => true, 'rides' => $stmt->fetchAll()]);
