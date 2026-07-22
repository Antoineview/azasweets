DROP DATABASE IF EXISTS azasweets;
CREATE DATABASE azasweets CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE azasweets;

CREATE TABLE products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) NOT NULL,
  price DECIMAL(10,0) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  image VARCHAR(255) NOT NULL
);

CREATE TABLE customers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(120) NULL,
  address VARCHAR(255) NULL,
  mail_address VARCHAR(120) NULL,
  is_admin TINYINT(1) NOT NULL DEFAULT 0
);

CREATE TABLE transactions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NOT NULL,
  transaction_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE transaction_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id INT UNSIGNED NOT NULL,
  seal_id INT UNSIGNED NULL,
  shipping_address VARCHAR(255) NOT NULL,
  shipped TINYINT(1) NOT NULL DEFAULT 0,
  shipping_date DATE NULL,
  arrived TINYINT(1) NOT NULL DEFAULT 0,
  arriving_date DATE NULL,
  FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);

CREATE TABLE seals (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  image VARCHAR(255) NULL,
  current_delivery_id INT UNSIGNED NULL,
  FOREIGN KEY (current_delivery_id) REFERENCES orders(id)
);

ALTER TABLE orders ADD CONSTRAINT fk_orders_seal FOREIGN KEY (seal_id) REFERENCES seals(id);

CREATE TABLE customer_favorites (
  customer_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  added_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (customer_id, product_id),
  FOREIGN KEY (customer_id) REFERENCES customers(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
