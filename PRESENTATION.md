# azasweets — presentation notes

## The pitch (30 seconds)

Azasweets is a Japanese sweet shop where every order is delivered by a seal (azarashi → azasweets). The whole interface is skeuomorphic wood, inspired by the old Apple Books shelf: products stand on 3D shelves drawn in one-point perspective, and the basket is a real woven basket seen from above with your sweets inside it.

## Architecture

```
Browser (HTML/CSS/JS, no framework)
   │  fetch() JSON
   ▼
PHP API  (public/api/*.php)          ← sessions, guards, validation
   │  PDO prepared statements
   ▼
MySQL    (azasweets database)        ← schema.sql + seed.sql
```

- Static HTML pages; each page's JS fetches JSON from the API and renders with template literals.
- Shared components: `header.js` (logo, basket badge, account dropdown), `api.js` (fetch wrapper + toasts), `basket.js` (localStorage basket store).
- The basket lives client-side in localStorage so guests can fill it; paying requires a session.
- `src/` holds shared PHP: `db.php` (PDO singleton), `auth.php` (session helpers + guards), `json.php` (responses + global exception handler), `orders_helpers.php` (status derivation, order details).

## Data model

`products`, `customers`, `transactions` + `transaction_items` (one row per product in a purchase), `orders` (shipping state), `seals` (couriers), `customer_favorites`. Order status is derived, never stored: Preparing → Shipped (`shipped=1`) → Arrived (`arrived=1`). Assigning a seal sets `seals.current_delivery_id`; arrival frees the seal.

## Security measures (Q&A ammunition)

- Every SQL query uses PDO prepared statements — no string concatenation, no SQL injection.
- Passwords hashed with `password_hash()` / verified with `password_verify()` (bcrypt).
- `session_regenerate_id(true)` on login/signup against session fixation.
- Server-side validation on every endpoint (required fields, numeric checks, stock checks) with proper HTTP status codes (401/403/404/409/422).
- Checkout runs in a DB transaction with `SELECT … FOR UPDATE` so stock cannot go negative under concurrent purchases.
- Admin endpoints re-check `is_admin` server-side on every call.
- Upload handling: extension whitelist, generated filename (`uniqid`), `move_uploaded_file`.
- All user content is escaped client-side (`escapeHtml`) before being injected into templates — no XSS through product names or addresses.
- A global exception handler returns clean JSON errors instead of leaking stack traces.

## Demo script (5 minutes)

1. Home: a red-and-white striped shop awning in true 3D perspective crowns the Highlights shelf, with a swaying hanging sign; every category is a horizontally scrollable shelf with carved arrow buttons. Hit a + button on any product: one of the shop's seventeen real seals pops up from the bottom of the screen, grabs the product and swims it into the basket icon. Then flip the Wood / KALLAX toggle in the logo bar — the ENTIRE site retheme (the awning becomes a clean IKEA-blue canopy with a yellow oval sign): IKEA-blue header with yellow logo, flat white panels, 3D white cube shelves in the same one-point perspective, IKEA price labels, empty cubbies padding the last row, and the basket becomes a FRAKTA bag seen from above. The choice persists in localStorage and works from every page. Flip back, open Sakura Mochi (gallery zoom, quantity, favorite as guest → refused with a toast).
2. Add to basket → basket page: the woven basket, click a sweet to change quantity, Pay as guest → redirected to Sign in (`?next=` returns to the basket).
3. Log in `goma / gomagoma` → Pay → shipping dialog prefilled → confirmation with the bobbing seal → My Orders shows the new order "Preparing".
4. Log in `admin / azarashi` → Dashboard: add a product with an image (it appears first on the home shelf), mark the order shipped, "Send a seal", mark arrived → the seal is freed; check the customer's order page reflects it.
5. Resize the window: mobile layout (stacked shelves, single-column product page).

## Likely questions

- **Why no framework?** The rubric asks for HTML/CSS/JS + PHP/MySQL fundamentals; a framework would hide exactly the things being graded (DOM, fetch, sessions, SQL).
- **Where does the wood look come from?** No images from the web: the grain is an inline SVG `feTurbulence` noise filter blended over CSS gradients; shelves are clip-path trapezoids sharing one vanishing point; every product illustration is a hand-written SVG.
- **How does the basket survive a refresh?** It is a JSON array in `localStorage`; the server only learns about it at checkout, where it re-validates ids, quantities and stock.
- **What stops me ordering 999 mochi?** The checkout transaction locks each product row (`FOR UPDATE`), checks stock, and rejects with 409 before any write.
- **How is the seal freed after delivery?** `arrive` sets the order arrived and nulls `seals.current_delivery_id`; `assign_seal` refuses seals that are already out (409) and orders already arrived.
- **Why are prices DECIMAL and yen?** Yen has no cents; DECIMAL(10,0) avoids float rounding entirely.
- **What would you add with more time?** CSRF tokens on state-changing endpoints, pagination, server-side image resizing, and an order e-mail via the customers' `mail_address` column.
- **What is the KALLAX toggle for?** A live theming demo: one `data-theme` attribute on the root element switches CSS custom properties and component overrides site-wide (wood skeuomorphism vs flat IKEA), while the shelf renderer swaps between wooden compartments and 3D white cubes built with the same clip-path perspective technique. It shows separation between data, markup generation and styling — and it doubles as the bonus feature.

## Where things live

| Piece | Path |
|---|---|
| Design system (wood, shelves, plaques) | `public/assets/css/wood.css` |
| Page layouts + responsive breakpoints | `public/assets/css/pages.css` |
| API endpoints | `public/api/` (`admin/` guarded) |
| Shared PHP helpers | `src/` |
| Schema + seed | `database/` |
| Product & basket artwork | `public/assets/img/` |
