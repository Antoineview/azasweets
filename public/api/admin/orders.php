<?php
require_once __DIR__ . '/../../../src/auth.php';
require_once __DIR__ . '/../../../src/orders_helpers.php';

require_admin();

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = db()->query('SELECT o.id, o.transaction_id, o.seal_id, o.shipping_address, o.shipped, o.shipping_date, o.arrived, o.arriving_date, t.transaction_date, c.username, s.name AS seal_name, s.image AS seal_image FROM orders o JOIN transactions t ON t.id = o.transaction_id JOIN customers c ON c.id = t.customer_id LEFT JOIN seals s ON s.id = o.seal_id ORDER BY o.id DESC');
    json_response(['orders' => attach_order_details($stmt->fetchAll())]);
}

if ($method !== 'POST') {
    json_error('Method not allowed', 405);
}

$body = json_body();
$action = $body['action'] ?? '';
$orderId = (int) ($body['order_id'] ?? 0);

$stmt = db()->prepare('SELECT * FROM orders WHERE id = ?');
$stmt->execute([$orderId]);
$order = $stmt->fetch();
if (!$order) {
    json_error('Order not found', 404);
}

if ($action === 'ship') {
    db()->prepare('UPDATE orders SET shipped = 1, shipping_date = CURDATE() WHERE id = ?')->execute([$orderId]);
    json_response(['updated' => true]);
}

if ($action === 'arrive') {
    db()->prepare('UPDATE orders SET arrived = 1, arriving_date = CURDATE() WHERE id = ?')->execute([$orderId]);
    db()->prepare('UPDATE seals SET current_delivery_id = NULL WHERE current_delivery_id = ?')->execute([$orderId]);
    json_response(['updated' => true]);
}

if ($action === 'assign_seal') {
    $sealId = (int) ($body['seal_id'] ?? 0);
    $sealStmt = db()->prepare('SELECT * FROM seals WHERE id = ?');
    $sealStmt->execute([$sealId]);
    $seal = $sealStmt->fetch();
    if (!$seal) {
        json_error('Seal not found', 404);
    }
    if ($seal['current_delivery_id'] !== null) {
        json_error($seal['name'] . ' is already out on a delivery', 409);
    }
    if ((int) $order['arrived'] === 1) {
        json_error('This order has already arrived', 409);
    }
    db()->prepare('UPDATE seals SET current_delivery_id = NULL WHERE current_delivery_id = ?')->execute([$orderId]);
    db()->prepare('UPDATE orders SET seal_id = ? WHERE id = ?')->execute([$sealId, $orderId]);
    db()->prepare('UPDATE seals SET current_delivery_id = ? WHERE id = ?')->execute([$orderId, $sealId]);
    json_response(['updated' => true]);
}

json_error('Unknown action', 400);
