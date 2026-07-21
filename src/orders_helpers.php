<?php
require_once __DIR__ . '/db.php';

function order_status(array $order): string
{
    if ((int) $order['arrived'] === 1) {
        return 'Arrived';
    }
    if ((int) $order['shipped'] === 1) {
        return 'Shipped';
    }
    return 'Preparing';
}

function attach_order_details(array $orders): array
{
    if (count($orders) === 0) {
        return [];
    }
    $transactionIds = array_column($orders, 'transaction_id');
    $placeholders = implode(',', array_fill(0, count($transactionIds), '?'));
    $stmt = db()->prepare("SELECT ti.transaction_id, ti.quantity, p.id AS product_id, p.name, p.price, p.image FROM transaction_items ti JOIN products p ON p.id = ti.product_id WHERE ti.transaction_id IN ($placeholders)");
    $stmt->execute($transactionIds);
    $itemsByTransaction = [];
    foreach ($stmt->fetchAll() as $item) {
        $itemsByTransaction[$item['transaction_id']][] = $item;
    }
    foreach ($orders as &$order) {
        $items = $itemsByTransaction[$order['transaction_id']] ?? [];
        $total = 0;
        foreach ($items as $item) {
            $total += $item['quantity'] * $item['price'];
        }
        $order['items'] = $items;
        $order['total'] = $total;
        $order['status'] = order_status($order);
    }
    return $orders;
}
