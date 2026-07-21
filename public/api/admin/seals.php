<?php
require_once __DIR__ . '/../../../src/auth.php';

require_admin();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = db()->query('SELECT id, name, current_delivery_id FROM seals ORDER BY name');
    json_response(['seals' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $body = json_body();
    $name = trim($body['name'] ?? '');
    if ($name === '') {
        json_error('A seal needs a name', 422);
    }
    db()->prepare('INSERT INTO seals (name) VALUES (?)')->execute([$name]);
    $stmt = db()->prepare('SELECT id, name, current_delivery_id FROM seals WHERE id = ?');
    $stmt->execute([(int) db()->lastInsertId()]);
    json_response(['seal' => $stmt->fetch()], 201);
}

json_error('Method not allowed', 405);
