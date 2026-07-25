<?php
// Un conducteur accepte une demande de trajet.
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

require_method('POST');

$in        = read_input();
$requestId = (int)($in['request_id'] ?? 0);
$driverId  = (int)($in['driver_id'] ?? 0);

if ($requestId <= 0 || $driverId <= 0) {
  json_error('request_id et driver_id requis.');
}

$pdo  = db();
$stmt = $pdo->prepare(
  "UPDATE ride_requests SET status = 'accepted', driver_id = ?
   WHERE id = ? AND status = 'pending'"
);
$stmt->execute([$driverId, $requestId]);

if ($stmt->rowCount() === 0) {
  json_error('Demande introuvable ou déjà traitée.', 409);
}

json_response(['success' => true, 'message' => 'Demande acceptée.']);
