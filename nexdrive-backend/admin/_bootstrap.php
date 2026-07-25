<?php
// Socle commun de l'espace d'administration NEXDRIVE (PHP natif).
// Sessions + CSRF + helpers. N'inclut PAS config/cors.php (qui force du JSON).
if (session_status() === PHP_SESSION_NONE) {
  session_start();
}
require_once __DIR__ . '/../config/database.php';

// Échappement HTML.
function e($s) {
  return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

// --- CSRF ---
function csrf_token() {
  if (empty($_SESSION['csrf'])) {
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
  }
  return $_SESSION['csrf'];
}
function csrf_field() {
  return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}
function csrf_check() {
  if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $token = $_POST['csrf'] ?? '';
    if (!hash_equals($_SESSION['csrf'] ?? '', (string)$token)) {
      http_response_code(419);
      exit('Jeton de sécurité invalide. Revenez en arrière et rechargez la page.');
    }
  }
}

// --- Session admin ---
function current_admin() {
  return $_SESSION['admin'] ?? null;
}
function require_admin() {
  if (!current_admin()) {
    redirect('login.php');
  }
}

// --- Divers ---
function redirect($to) {
  header('Location: ' . $to);
  exit;
}
function flash_set($msg, $type = 'success') {
  $_SESSION['flash'] = ['msg' => $msg, 'type' => $type];
}
function flash_get() {
  $f = $_SESSION['flash'] ?? null;
  unset($_SESSION['flash']);
  return $f;
}
function admins_exist() {
  try {
    return (int)db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
  } catch (Exception $e) {
    return false;
  }
}
