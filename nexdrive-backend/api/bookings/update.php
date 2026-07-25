<?php
// Change le statut d'une réservation (annulation passager ou conducteur).
// Restitue les places au trajet lorsqu'une réservation est annulée.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in        = read_input();
$bookingId = (int)($in['booking_id'] ?? 0);
$status    = trim($in['status'] ?? '');
$actorId   = (int)($in['user_id'] ?? 0); // qui effectue l'action (passager ou conducteur)

if ($bookingId <= 0 || !in_array($status, ['confirmed', 'cancelled'], true)) {
  json_error('booking_id et status (confirmed|cancelled) requis.');
}

$pdo = db();

try {
  $pdo->beginTransaction();

  $stmt = $pdo->prepare(
    'SELECT b.id, b.seats, b.status, b.ride_id, b.passenger_id, r.driver_id
     FROM bookings b JOIN rides r ON r.id = b.ride_id
     WHERE b.id = ? FOR UPDATE'
  );
  $stmt->execute([$bookingId]);
  $booking = $stmt->fetch();

  if (!$booking) {
    $pdo->rollBack();
    json_error('Réservation introuvable.', 404);
  }

  // Seul le passager concerné ou le conducteur du trajet peut modifier la réservation.
  if ($actorId > 0
      && $actorId !== (int)$booking['passenger_id']
      && $actorId !== (int)$booking['driver_id']) {
    $pdo->rollBack();
    json_error('Action non autorisée.', 403);
  }

  if ($booking['status'] === $status) {
    $pdo->commit();
    json_response(['success' => true, 'message' => 'Aucun changement.']);
  }

  $pdo->prepare('UPDATE bookings SET status = ? WHERE id = ?')->execute([$status, $bookingId]);

  // Rend les places au trajet quand on annule une réservation qui les occupait.
  if ($status === 'cancelled' && $booking['status'] !== 'cancelled') {
    $pdo->prepare('UPDATE rides SET seats_available = seats_available + ?,
                   status = IF(status = "full", "active", status) WHERE id = ?')
        ->execute([(int)$booking['seats'], (int)$booking['ride_id']]);
  }

  $pdo->commit();
  json_response(['success' => true, 'message' => 'Réservation mise à jour.']);
} catch (Exception $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  json_error('Mise à jour impossible.', 500);
}
