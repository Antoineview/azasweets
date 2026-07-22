<?php
require_once __DIR__ . '/../../src/auth.php';
require_once __DIR__ . '/../../src/orders_helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_error('Method not allowed', 405);
}

$customer = require_customer();

$stmt = db()->prepare('SELECT o.id, o.transaction_id, o.shipping_address, o.shipped, o.shipping_date, o.arrived, o.arriving_date, t.transaction_date, s.name AS seal_name, s.image AS seal_image FROM orders o JOIN transactions t ON t.id = o.transaction_id LEFT JOIN seals s ON s.id = o.seal_id WHERE t.customer_id = ? ORDER BY o.id DESC');
$stmt->execute([$customer['id']]);
$orders = $stmt->fetchAll();

json_response(['orders' => attach_order_details($orders)]);
