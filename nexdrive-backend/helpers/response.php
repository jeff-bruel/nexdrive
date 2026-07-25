<?php
// Réponses JSON uniformes + lecture du corps de requête.

function json_response($data, $code = 200) {
  http_response_code($code);
  echo json_encode($data, JSON_UNESCAPED_UNICODE);
  exit;
}

function json_error($message, $code = 400) {
  json_response(['success' => false, 'message' => $message], $code);
}

// Récupère les données envoyées : JSON (application/json) ou form-data.
function read_input() {
  $raw = file_get_contents('php://input');
  $json = json_decode($raw, true);
  if (is_array($json)) {
    return array_merge($_GET, $_POST, $json);
  }
  return array_merge($_GET, $_POST);
}

// Exige que la méthode HTTP soit celle attendue.
function require_method($method) {
  if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
    json_error('Méthode non autorisée.', 405);
  }
}
