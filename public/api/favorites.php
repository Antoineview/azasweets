<?php
require_once __DIR__ . '/../../src/auth.php';

$customer = require_customer();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = db()->prepare('SELECT p.*, f.added_date FROM customer_favorites f JOIN products p ON p.id = f.product_id WHERE f.customer_id = ? ORDER BY f.added_date DESC');
    $stmt->execute([$customer['id']]);
    json_response(['favorites' => $stmt->fetchAll()]);
}

if ($method === 'POST') {
    $body = json_body();
    $productId = (int) ($body['product_id'] ?? 0);
    $stmt = db()->prepare('SELECT id FROM products WHERE id = ?');
    $stmt->execute([$productId]);
    if (!$stmt->fetch()) {
        json_error('Product not found', 404);
    }
    $insert = db()->prepare('INSERT IGNORE INTO customer_favorites (customer_id, product_id) VALUES (?, ?)');
    $insert->execute([$customer['id'], $productId]);
    json_response(['favorited' => true], 201);
}

if ($method === 'DELETE') {
    $productId = (int) ($_GET['product_id'] ?? 0);
    $delete = db()->prepare('DELETE FROM customer_favorites WHERE customer_id = ? AND product_id = ?');
    $delete->execute([$customer['id'], $productId]);
    json_response(['favorited' => false]);
}

json_error('Method not allowed', 405);
