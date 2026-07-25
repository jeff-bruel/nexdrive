<?php
// Recherche de trajets (par ville de départ, destination, date).
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../helpers/response.php';

$departure   = trim($_GET['departure'] ?? '');
$destination = trim($_GET['destination'] ?? '');
$date        = trim($_GET['date'] ?? '');

// Filtres avancés (facultatifs).
$maxPrice  = isset($_GET['max_price'])  && $_GET['max_price']  !== '' ? (float)$_GET['max_price']  : null;
$minSeats  = isset($_GET['min_seats'])  && $_GET['min_seats']  !== '' ? (int)$_GET['min_seats']    : null;
$minRating = isset($_GET['min_rating']) && $_GET['min_rating'] !== '' ? (float)$_GET['min_rating']  : null;
$sort      = $_GET['sort'] ?? 'date'; // date | price | rating

$sql = "SELECT r.id, r.driver_id, r.departure, r.destination, r.ride_date, r.ride_time,
               r.price, r.seats_available, r.status,
               u.full_name AS driver_name, u.phone AS driver_phone, u.rating_avg,
               v.brand, v.model
        FROM rides r
        JOIN users u ON u.id = r.driver_id
        LEFT JOIN vehicles v ON v.user_id = u.id
        WHERE r.status = 'active' AND r.seats_available > 0";

$params = [];
if ($departure !== '') {
  $sql .= ' AND r.departure LIKE ?';
  $params[] = '%' . $departure . '%';
}
if ($destination !== '') {
  $sql .= ' AND r.destination LIKE ?';
  $params[] = '%' . $destination . '%';
}
if ($date !== '') {
  $sql .= ' AND r.ride_date = ?';
  $params[] = $date;
}
if ($maxPrice !== null) {
  $sql .= ' AND r.price <= ?';
  $params[] = $maxPrice;
}
if ($minSeats !== null) {
  $sql .= ' AND r.seats_available >= ?';
  $params[] = $minSeats;
}
if ($minRating !== null) {
  $sql .= ' AND u.rating_avg >= ?';
  $params[] = $minRating;
}

// Tri : liste blanche (jamais de valeur brute dans le SQL).
switch ($sort) {
  case 'price':  $sql .= ' ORDER BY r.price ASC, r.ride_date ASC'; break;
  case 'rating': $sql .= ' ORDER BY u.rating_avg DESC, r.ride_date ASC'; break;
  default:       $sql .= ' ORDER BY r.ride_date ASC, r.ride_time ASC'; break;
}
$sql .= ' LIMIT 50';

$pdo  = db();
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$rides = $stmt->fetchAll();

json_response(['success' => true, 'rides' => $rides]);
