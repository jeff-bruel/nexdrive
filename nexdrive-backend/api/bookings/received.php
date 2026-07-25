<?php
// Réservations reçues par un conducteur sur ses trajets publiés.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$driverId = (int)($_GET['driver_id'] ?? 0);
if ($driverId <= 0) {
  json_error('driver_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT b.id, b.seats, b.status, b.created_at,
          r.id AS ride_id, r.departure, r.destination, r.ride_date, r.ride_time, r.price,
          u.id AS passenger_id, u.full_name AS passenger_name, u.phone AS passenger_phone
   FROM bookings b
   JOIN rides r ON r.id = b.ride_id
   JOIN users u ON u.id = b.passenger_id
   WHERE r.driver_id = ?
   ORDER BY r.ride_date DESC, r.ride_time DESC'
);
$stmt->execute([$driverId]);

json_response(['success' => true, 'bookings' => $stmt->fetchAll()]);
