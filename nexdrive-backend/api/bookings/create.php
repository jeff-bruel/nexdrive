<?php
// Réservation d'une place sur un trajet (décrémente les places disponibles).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in          = read_input();
$rideId      = (int)($in['ride_id'] ?? 0);
$passengerId = (int)($in['passenger_id'] ?? 0);
$seats       = max(1, (int)($in['seats'] ?? 1));
$payProvider = trim($in['payment_method'] ?? $in['provider'] ?? '');
$payProvider = in_array($payProvider, ['moov', 'orange', 'wave', 'mtn'], true) ? $payProvider : null;

if ($rideId <= 0 || $passengerId <= 0) {
  json_error('ride_id et passenger_id requis.');
}

$pdo = db();

try {
  $pdo->beginTransaction();

  $stmt = $pdo->prepare('SELECT seats_available, price FROM rides WHERE id = ? FOR UPDATE');
  $stmt->execute([$rideId]);
  $ride = $stmt->fetch();

  if (!$ride) {
    $pdo->rollBack();
    json_error('Trajet introuvable.', 404);
  }
  if ((int)$ride['seats_available'] < $seats) {
    $pdo->rollBack();
    json_error('Plus assez de places disponibles.', 409);
  }

  $pdo->prepare('INSERT INTO bookings (ride_id, passenger_id, seats, status) VALUES (?, ?, ?, "confirmed")')
      ->execute([$rideId, $passengerId, $seats]);
  $bookingId = (int)$pdo->lastInsertId();

  $pdo->prepare('UPDATE rides SET seats_available = seats_available - ?,
                 status = IF(seats_available - ? <= 0, "full", status) WHERE id = ?')
      ->execute([$seats, $seats, $rideId]);

  // Paiement mobile money (Moov / Orange Money / Wave) associé à la réservation.
  // Pas de transaction réelle : on enregistre le paiement « en attente » (held).
  if ($payProvider !== null) {
    $amount = (float)$ride['price'] * $seats;
    $pdo->prepare('INSERT INTO payments (booking_id, amount, method, provider, status)
                   VALUES (?, ?, "mobile_money", ?, "held")')
        ->execute([$bookingId, $amount, $payProvider]);
  }

  $pdo->commit();

  json_response(['success' => true, 'message' => 'Réservation confirmée.', 'booking_id' => $bookingId], 201);
} catch (Exception $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  json_error('Réservation impossible.', 500);
}
