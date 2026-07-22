# azasweets — アザラスイツ

A skeuomorphic wooden e-commerce site for Japanese sweets, delivered to your door by a fleet of dedicated seals.

## Stack

- PHP 8 + MySQL, PDO with prepared statements, PHP sessions
- Vanilla HTML / CSS / JS frontend calling a PHP JSON API
- Wood-grain design system in pure CSS, modeled on the old Apple Books shelf

## Setup

```sh
brew install php mysql
brew services start mysql
mysql -u root < database/schema.sql
mysql -u root < database/seed.sql
php -S 127.0.0.1:8000 -t public
```

Then open http://127.0.0.1:8000

Database credentials live in `src/config.php` (defaults: `root`, empty password).

## Seeded data

The seed loads the full product catalogue (43 Japanese snacks across Chocolate, Traditional Sweets, Snacks, Drinks and Instant Noodles) and 50 historical transactions with their customers, all imported from the project CSV data set, plus seventeen seal couriers — each with a name and a real photo used across the admin roster, order details and the add-to-basket delivery animation.

| Username | Password | Role |
|---|---|---|
| admin | azarashi | admin |
| goma | gomagoma | customer |
| emi.ito, taro.yamada, … (49 imported customers) | sweets123 | customer |

Imported customers use their e-mail local part as username and share the `sweets123` password; each owns their historical delivered order. The `goma` account carries two live demo orders (one delivered, one currently shipped with a seal assigned) so the My Orders page and the admin flows have something actionable; `admin` unlocks the dashboard at `/admin.html` for adding products, managing orders and sending seals out on deliveries.
