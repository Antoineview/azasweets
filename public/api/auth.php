<?php
require_once __DIR__ . '/../../src/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    json_response(['customer' => current_customer()]);
}

if ($method !== 'POST') {
    json_error('Method not allowed', 405);
}

$body = json_body();
$action = $body['action'] ?? '';

if ($action === 'signup') {
    $username = trim($body['username'] ?? '');
    $password = $body['password'] ?? '';
    if ($username === '' || strlen($password) < 4) {
        json_error('A name and a password of at least 4 characters are required', 422);
    }
    $stmt = db()->prepare('SELECT id FROM customers WHERE username = ?');
    $stmt->execute([$username]);
    if ($stmt->fetch()) {
        json_error('This name is already taken', 409);
    }
    $insert = db()->prepare('INSERT INTO customers (username, password_hash) VALUES (?, ?)');
    $insert->execute([$username, password_hash($password, PASSWORD_DEFAULT)]);
    start_session();
    session_regenerate_id(true);
    $_SESSION['customer_id'] = (int) db()->lastInsertId();
    json_response(['customer' => current_customer()], 201);
}

if ($action === 'login') {
    $username = trim($body['username'] ?? '');
    $password = $body['password'] ?? '';
    $stmt = db()->prepare('SELECT id, password_hash FROM customers WHERE username = ?');
    $stmt->execute([$username]);
    $row = $stmt->fetch();
    if (!$row || !password_verify($password, $row['password_hash'])) {
        json_error('Wrong name or password', 401);
    }
    start_session();
    session_regenerate_id(true);
    $_SESSION['customer_id'] = (int) $row['id'];
    json_response(['customer' => current_customer()]);
}

if ($action === 'logout') {
    start_session();
    $_SESSION = [];
    session_destroy();
    json_response(['customer' => null]);
}

json_error('Unknown action', 400);
