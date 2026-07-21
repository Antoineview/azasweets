<?php
require_once __DIR__ . '/../../../src/auth.php';

require_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_error('Method not allowed', 405);
}

$name = trim($_POST['name'] ?? '');
$category = trim($_POST['category'] ?? '');
$price = $_POST['price'] ?? '';
$stock = $_POST['stock'] ?? '';
$description = trim($_POST['description'] ?? '');

if ($name === '' || $category === '' || $description === '') {
    json_error('Name, category and description are required', 422);
}
if (!is_numeric($price) || (float) $price < 0) {
    json_error('Price must be a positive number', 422);
}
if (!ctype_digit((string) $stock)) {
    json_error('Stock must be a whole number', 422);
}
if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
    json_error('A product image is required', 422);
}

$extension = strtolower(pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION));
$allowed = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
if (!in_array($extension, $allowed, true)) {
    json_error('Image must be png, jpg, gif, webp or svg', 422);
}

$filename = 'product-' . uniqid() . '.' . $extension;
$destination = __DIR__ . '/../../assets/img/products/' . $filename;
if (!move_uploaded_file($_FILES['image']['tmp_name'], $destination)) {
    json_error('Could not store the image', 500);
}

$imagePath = 'assets/img/products/' . $filename;
$insert = db()->prepare('INSERT INTO products (name, category, price, stock, description, image) VALUES (?, ?, ?, ?, ?, ?)');
$insert->execute([$name, $category, (float) $price, (int) $stock, $description, $imagePath]);

$stmt = db()->prepare('SELECT * FROM products WHERE id = ?');
$stmt->execute([(int) db()->lastInsertId()]);
json_response(['product' => $stmt->fetch()], 201);
