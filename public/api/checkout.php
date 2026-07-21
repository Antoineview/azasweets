<?php
require_once __DIR__ . '/../../src/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$customer = require_customer();
$body = json_body();
$items = $body['items'] ?? [];
$address = trim($body['shipping_address'] ?? '');

if (!is_array($items) || count($items) === 0) {
    json_error('The basket is empty', 422);
}
if ($address === '') {
    json_error('A shipping address is required', 422);
}

$pdo = db();
$pdo->beginTransaction();
try {
    $select = $pdo->prepare('SELECT id, name, stock FROM products WHERE id = ? FOR UPDATE');
    $normalized = [];
    foreach ($items as $item) {
        $productId = (int) ($item['productId'] ?? 0);
        $quantity = (int) ($item['quantity'] ?? 0);
        if ($productId <= 0 || $quantity <= 0) {
            $pdo->rollBack();
            json_error('Invalid basket item', 422);
        }
        $select->execute([$productId]);
        $product = $select->fetch();
        if (!$product) {
            $pdo->rollBack();
            json_error('Product not found', 404);
        }
        if ((int) $product['stock'] < $quantity) {
            $pdo->rollBack();
            json_error('Not enough stock for ' . $product['name'], 409);
        }
        $normalized[] = [$productId, $quantity];
    }
    $pdo->prepare('INSERT INTO transactions (customer_id) VALUES (?)')->execute([$customer['id']]);
    $transactionId = (int) $pdo->lastInsertId();
    $insertItem = $pdo->prepare('INSERT INTO transaction_items (transaction_id, product_id, quantity) VALUES (?, ?, ?)');
    $decrement = $pdo->prepare('UPDATE products SET stock = stock - ? WHERE id = ?');
    foreach ($normalized as [$productId, $quantity]) {
        $insertItem->execute([$transactionId, $productId, $quantity]);
        $decrement->execute([$quantity, $productId]);
    }
    $pdo->prepare('INSERT INTO orders (transaction_id, shipping_address, arriving_date) VALUES (?, ?, DATE_ADD(CURDATE(), INTERVAL 5 DAY))')->execute([$transactionId, $address]);
    $orderId = (int) $pdo->lastInsertId();
    $pdo->commit();
    json_response(['order_id' => $orderId], 201);
} catch (Throwable $exception) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    json_error('Checkout failed', 500);
}
