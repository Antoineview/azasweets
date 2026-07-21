<?php
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/json.php';

function start_session(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

function current_customer(): ?array
{
    start_session();
    if (!isset($_SESSION['customer_id'])) {
        return null;
    }
    $stmt = db()->prepare('SELECT id, username, full_name, address, mail_address, is_admin FROM customers WHERE id = ?');
    $stmt->execute([$_SESSION['customer_id']]);
    $customer = $stmt->fetch();
    return $customer ?: null;
}

function require_customer(): array
{
    $customer = current_customer();
    if ($customer === null) {
        json_error('Authentication required', 401);
    }
    return $customer;
}

function require_admin(): array
{
    $customer = require_customer();
    if (!$customer['is_admin']) {
        json_error('Admin access required', 403);
    }
    return $customer;
}
