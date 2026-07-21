<?php
require_once __DIR__ . '/../../src/db.php';
require_once __DIR__ . '/../../src/json.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_error('Method not allowed', 405);
}

$id = $_GET['id'] ?? null;
if ($id !== null) {
    $stmt = db()->prepare('SELECT * FROM products WHERE id = ?');
    $stmt->execute([(int) $id]);
    $product = $stmt->fetch();
    if (!$product) {
        json_error('Product not found', 404);
    }
    json_response(['product' => $product]);
}

$category = trim($_GET['category'] ?? '');
if ($category !== '') {
    $stmt = db()->prepare('SELECT * FROM products WHERE category = ? ORDER BY id');
    $stmt->execute([$category]);
    json_response(['products' => $stmt->fetchAll()]);
}

$stmt = db()->query('SELECT * FROM products ORDER BY id');
json_response(['products' => $stmt->fetchAll()]);
