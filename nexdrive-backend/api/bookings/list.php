<?php
// Réservations d'un passager (avec les infos du trajet et du conducteur).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$passengerId = (int)($_GET['passenger_id'] ?? 0);
if ($passengerId <= 0) {
  json_error('passenger_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  'SELECT b.id, b.seats, b.status, b.created_at,
          r.id AS ride_id, r.departure, r.destination, r.ride_date, r.ride_time,
          r.price, r.status AS ride_status,
          u.id AS driver_id, u.full_name AS driver_name, u.rating_avg AS driver_rating,
          u.phone AS driver_phone
   FROM bookings b
   JOIN rides r ON r.id = b.ride_id
   JOIN users u ON u.id = r.driver_id
   WHERE b.passenger_id = ?
   ORDER BY r.ride_date DESC, r.ride_time DESC'
);
$stmt->execute([$passengerId]);

json_response(['success' => true, 'bookings' => $stmt->fetchAll()]);
