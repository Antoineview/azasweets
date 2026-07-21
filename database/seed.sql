USE azasweets;

INSERT INTO products (name, category, price, stock, description, image) VALUES
('Sakura Mochi', 'Mochi', 480, 24, 'A soft pink mochi wrapped in a salted cherry blossom leaf, filled with smooth red bean paste. Spring on a plate, whatever the season.', 'assets/img/products/sakura-mochi.svg'),
('Kinako Mochi', 'Mochi', 420, 30, 'Pillowy rice cakes generously dusted with roasted soybean flour and finished with a drizzle of brown sugar syrup.', 'assets/img/products/kinako-mochi.svg'),
('Daifuku', 'Mochi', 450, 28, 'A cloud of pounded rice hiding a heart of sweet azuki bean paste. The classic that never misses.', 'assets/img/products/daifuku.svg'),
('Matcha Dango', 'Dango', 390, 22, 'Three chewy dumplings infused with stone-milled matcha, skewered and lightly grilled for a toasty edge.', 'assets/img/products/matcha-dango.svg'),
('Hanami Dango', 'Dango', 410, 26, 'The famous pink, white and green trio, sweet and springy. Best enjoyed under the cherry trees.', 'assets/img/products/hanami-dango.svg'),
('Mitarashi Dango', 'Dango', 380, 20, 'Grilled dumplings glazed with a glossy sweet soy sauce. Smoky, sticky, irresistible.', 'assets/img/products/mitarashi-dango.svg'),
('Taiyaki', 'Baked', 350, 18, 'A crisp fish-shaped cake baked to order and filled all the way to the tail with red bean paste.', 'assets/img/products/taiyaki.svg'),
('Dorayaki', 'Baked', 400, 25, 'Two honeyed castella pancakes hugging a generous layer of azuki filling. A certain robot cat''s favourite.', 'assets/img/products/dorayaki.svg'),
('Melonpan', 'Baked', 320, 16, 'A golden bun with a crackly cookie crust scored like a melon. Crunchy outside, fluffy inside.', 'assets/img/products/melonpan.svg'),
('Konpeito', 'Candy', 250, 40, 'Tiny star-shaped sugar candies in a rainbow of colours, tumbled for two weeks until perfectly spiky.', 'assets/img/products/konpeito.svg'),
('Ramune Drops', 'Candy', 280, 35, 'Fizzy soda-flavoured candies that pop and tingle like the first sip of a cold ramune.', 'assets/img/products/ramune-drops.svg'),
('Amezaiku Seal', 'Candy', 300, 12, 'A hand-pulled candy sculpted into a little seal, almost too cute to eat. Almost.', 'assets/img/products/amezaiku-seal.svg');

INSERT INTO customers (username, password_hash, full_name, address, mail_address, is_admin) VALUES
('admin', '$2y$12$9C7DZ5nZgpZFWW7c9msI6ernsbA6J1u8mayOCmd1ZTFLQekRXq.X6', 'Azasweets Keeper', 'Azasweets HQ, Otaru', 'admin@azasweets.jp', 1),
('goma', '$2y$12$8eLhwK7HuI8vE0.6pI4V4u/NN/EhpaQN7lur6rdneQQuLoS6o/B7e', 'Goma Azarashi', '2-1 Ukigori Street, Otaru', 'goma@azasweets.jp', 0);

INSERT INTO seals (name) VALUES ('Goma'), ('Yuki'), ('Tama'), ('Fuwa'), ('Maru');

INSERT INTO transactions (customer_id, transaction_date) VALUES
(2, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(2, DATE_SUB(NOW(), INTERVAL 2 DAY));

INSERT INTO transaction_items (transaction_id, product_id, quantity) VALUES
(1, 1, 2),
(1, 7, 1),
(2, 10, 3),
(2, 4, 2);

INSERT INTO orders (transaction_id, seal_id, shipping_address, shipped, shipping_date, arrived, arriving_date) VALUES
(1, 2, '2-1 Ukigori Street, Otaru', 1, DATE_SUB(CURDATE(), INTERVAL 8 DAY), 1, DATE_SUB(CURDATE(), INTERVAL 5 DAY)),
(2, 1, '2-1 Ukigori Street, Otaru', 1, DATE_SUB(CURDATE(), INTERVAL 1 DAY), 0, DATE_ADD(CURDATE(), INTERVAL 2 DAY));

UPDATE seals SET current_delivery_id = 2 WHERE id = 1;
