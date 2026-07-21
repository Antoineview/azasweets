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

## Seeded accounts

| Username | Password | Role |
|---|---|---|
| admin | azarashi | admin |
| goma | gomagoma | customer |

The `goma` account comes with two orders so the My Orders page has something to show; `admin` unlocks the dashboard at `/admin.html` for adding products, managing orders and sending seals out on deliveries.
