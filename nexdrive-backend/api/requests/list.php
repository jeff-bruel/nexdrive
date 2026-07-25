<?php
// Liste des demandes de trajet en attente (vue conducteur).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$pdo  = db();
$stmt = $pdo->query(
  "SELECT rr.id, rr.departure, rr.destination, rr.req_date, rr.req_time,
          rr.passengers, rr.notes, rr.status,
          u.full_name AS passenger_name
   FROM ride_requests rr
   JOIN users u ON u.id = rr.passenger_id
   WHERE rr.status = 'pending'
   ORDER BY rr.created_at DESC
   LIMIT 100"
);

json_response(['success' => true, 'requests' => $stmt->fetchAll()]);
