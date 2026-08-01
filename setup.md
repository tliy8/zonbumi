# Zon Bumijaya Headless E-Commerce — Setup & Architecture Guide

This documentation provides comprehensive setup instructions, architectural design details, database schemas, and API contracts for developers and AI agents working on the **Zon Bumijaya** project.

---

## 1. System Overview & Architecture

Zon Bumijaya is a modern, decoupled (headless) e-commerce application designed for a premium frozen food distributor in Malaysia.

```
┌─────────────────────────────────────────┐        REST API (Sanctum Tokens)       ┌─────────────────────────────────────────────────┐
│           Next.js Storefront            │ ────────────────────────────────────> │                 Laravel Backend                 │
│        (http://localhost:3000)          │                                       │            (http://localhost:8000)              │
│                                         │                                       │                                                 │
│ • Next.js 16 + React 19                 │                                       │ • Laravel 13 + PHP 8.2+                         │
│ • TailwindCSS v4 + GSAP                 │                                       │ • Lunar PHP 4 (Headless E-commerce Engine)      │
│ • i18n Internationalization (next-intl) │                                       │ • Filament v4 Admin Panel (/lunar)              │
│ • Client-side Cart & Checkout State     │                                       │ • MySQL Database                                │
└─────────────────────────────────────────┘                                       └─────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```
zonbumi/
├── setup.md                             # This documentation file
├── DESIGN.md                            # UI/UX design specifications
├── REQUIREMENTS.md                      # Business and feature requirements
├── zon-bumijaya/                        # Next.js Frontend Application
│   ├── src/
│   │   ├── app/                         # App Router pages ([locale]/shop, checkout, etc.)
│   │   ├── components/                  # React components (Header, Footer, ProductGrid, etc.)
│   │   ├── context/                     # React Context (AuthContext, CartContext)
│   │   └── lib/
│   │       └── api/                     # Lunar API client functions (lunar.ts)
│   ├── .env.local                       # Environment variables (NEXT_PUBLIC_BACKEND_URL)
│   └── package.json
└── zon-bumijaya-backend/                # Laravel Backend API & Admin Panel
    ├── app/
    │   ├── Filament/
    │   │   ├── Extensions/              # Lunar Panel extensions (ProductLabelEditExtension)
    │   │   └── Resources/               # Custom Filament v4 resources (ClaimResource, ProductLabelResource)
    │   ├── Models/                      # Eloquent models (Claim, ProductLabel, ProductLabelValue, User)
    │   └── Providers/
    │       └── AppServiceProvider.php   # Lunar Panel setup & resource discovery
    ├── database/
    │   └── migrations/                  # DB migration files for custom tables
    ├── routes/
    │   └── api.php                      # Headless storefront REST API routes
    ├── .env                             # Laravel environment file
    └── composer.json
```

---

## 3. Prerequisites & Requirements

- **PHP**: `>= 8.2` (with PDO, MySQLi, OpenSSL, Mbstring, Ctype, JSON, BCMath extensions)
- **Node.js**: `>= 18.x` (Recommended: Node 20+)
- **Composer**: `>= 2.x`
- **Database**: MySQL `8.0+` or MariaDB `10.4+`

---

## 4. Step-by-Step Installation & Setup

### A. Backend Setup (`zon-bumijaya-backend`)

1. **Navigate to the backend directory**:
   ```bash
   cd G:\Storage\Project\Laravel\zonbumi\zon-bumijaya-backend
   ```

2. **Install PHP Dependencies**:
   ```bash
   composer install
   ```

3. **Configure Environment File**:
   Copy or edit `.env` to set up database credentials:
   ```ini
   APP_NAME="Zon Bumijaya"
   APP_ENV=local
   APP_KEY=base64:...
   APP_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=zonbumi
   DB_USERNAME=root
   DB_PASSWORD=1234
   ```

4. **Run Database Migrations & Lunar Setup**:
   ```bash
   php artisan migrate
   php artisan lunar:install
   ```

5. **Create Admin User for Lunar Panel**:
   ```bash
   php artisan lunar:user
   ```

6. **Clear & Optimize Cache**:
   ```bash
   php artisan optimize:clear
   ```

7. **Start Backend Server**:
   ```bash
   php artisan serve --port=8000
   ```
   The backend API will be live at `http://localhost:8000` and the Lunar Admin Panel at `http://localhost:8000/lunar`.

---

### B. Frontend Setup (`zon-bumijaya`)

1. **Navigate to the frontend directory**:
   ```bash
   cd G:\Storage\Project\Laravel\zonbumi\zon-bumijaya
   ```

2. **Install Node Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment File (`.env.local`)**:
   Ensure `.env.local` exists in `zon-bumijaya/`:
   ```ini
   NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
   ```

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
   The storefront will be live at `http://localhost:3000`.

---

## 5. Database Structure & Schema Details

The database (`zonbumi`) combines **Lunar PHP core tables** with **custom project extension tables**.

### A. Custom Project Extension Tables

#### 1. `claims` (Defrost Damage Claims)
Stores customer reports of defrost/thermal damage during cold-chain transport.
```sql
CREATE TABLE `claims` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `claim_id` varchar(255) NOT NULL UNIQUE,       -- Human reference (e.g. CLAIM-84920)
  `order_id` varchar(255) NOT NULL,              -- Order reference code
  `customer_name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `item_sku` varchar(255) NOT NULL,
  `condition_notes` text NOT NULL,
  `status` enum('pending','investigating','approved','rejected') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
);
```

#### 2. `product_labels` (Filter Labels Header)
Defines dynamic filter groups (e.g. Category, Storage Temp, Certifications).
```sql
CREATE TABLE `product_labels` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,                  -- Display name (e.g. Category)
  `handle` varchar(255) NOT NULL UNIQUE,         -- Key handle (e.g. category, storage_temp)
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
);
```

#### 3. `product_label_values` (Filter Label Options)
Defines selectable options under a label (e.g. Frozen Meats under Category).
```sql
CREATE TABLE `product_label_values` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `label_id` bigint unsigned NOT NULL,           -- FK -> product_labels.id
  `value` varchar(255) NOT NULL,                 -- Display value (e.g. Frozen Meats)
  `handle` varchar(255) NOT NULL,                -- Key handle (e.g. frozen-meats, FROZEN, halal)
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`label_id`) REFERENCES `product_labels` (`id`) ON DELETE CASCADE
);
```

#### 4. `product_label_value` (Product <-> Label Value Pivot)
Links Lunar Products to their assigned filter label values.
```sql
CREATE TABLE `product_label_value` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,         -- FK -> lunar_products.id
  `label_value_id` bigint unsigned NOT NULL,     -- FK -> product_label_values.id
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  FOREIGN KEY (`product_id`) REFERENCES `lunar_products` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`label_value_id`) REFERENCES `product_label_values` (`id`) ON DELETE CASCADE
);
```

---

### B. Core Lunar PHP Tables (Key Models)

- `lunar_products`: Main product records (id, status, attribute_data).
- `lunar_product_variants`: Inventory, SKU, stock count, weight, and dimensions for variants.
- `lunar_prices`: Price records linked to variants and currencies (stored in minor units/sen).
- `lunar_orders`: Submitted customer orders (reference, status, totals, meta, tax_breakdown).
- `lunar_order_lines`: Line items for each order (purchasable_id -> variant, quantity, unit_price).
- `lunar_customers`: Linked customer profiles for store users.
- `lunar_currencies`: Store currencies (Default: MYR, decimal_places: 2).
- `lunar_channels`: Sales channels (Default: Storefront).

---

## 6. API Route Contracts (`routes/api.php`)

All API responses follow a consistent JSON format: `{ "success": true|false, "data": ..., "message": ... }`.

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/api/auth/register` | `POST` | Public | Create customer account & generate Sanctum token |
| `/api/auth/login` | `POST` | Public | Authenticate customer & return Sanctum token |
| `/api/auth/me` | `GET` | Bearer Token | Fetch current logged-in user profile |
| `/api/auth/logout` | `POST` | Bearer Token | Revoke active Sanctum token |
| `/api/products` | `GET` | Public | List all products (with dynamic stock, labels, prices) |
| `/api/products/{id_or_slug}` | `GET` | Public | Fetch detailed product information |
| `/api/categories` | `GET` | Public | Fetch category listing derived from `category` label |
| `/api/labels` | `GET` | Public | Fetch all filter labels & their values for frontend filters |
| `/api/postcodes/check` | `POST` | Public | Check 5-digit Malaysian postcode cold-chain serviceability |
| `/api/orders` | `POST` | Bearer Token | Submit checkout order, create `Order` + `OrderLine`, decrement variant stock |
| `/api/claims` | `POST` | Public | Submit defrost damage claim report |

---

## 7. Admin Panel & Extension Architecture

### Access
The admin interface runs on **Filament v4** embedded inside Lunar PHP:
- **URL**: `http://localhost:8000/lunar`

### Custom Resources Registered in `/lunar` Navigation:
- **Customer Support → Defrost Damage Claims** (`ClaimResource`)
- **Product Catalog → Filter Labels** (`ProductLabelResource`)
- **Product Catalog → Product Types** (`ProductTypeResource` - Overridden to keep permanently visible as top-level item)

Custom resources and overrides are configured in `app/Providers/AppServiceProvider.php`:
```php
LunarPanel::panel(function ($panel) {
    return $panel
        ->brandName('Zonbumi Store')
        ->discoverResources(in: app_path('Filament/Resources'), for: 'App\Filament\Resources');
})->register();
```

### Extending Lunar Product Edit Form (`ProductLabelEditExtension`)
To allow admins to select filter labels per product, an `EditPageExtension` is registered:
- **Location**: `app/Filament/Extensions/ProductLabelEditExtension.php`
- **Hook Registration**:
  ```php
  LunarPanel::extensions([
      EditProduct::class => [
          ProductLabelEditExtension::class,
      ],
  ]);
  ```
- **Form Injection**: Injects a collapsible **🏷️ Filter Labels** section with `CheckboxList` inputs into Lunar's `EditProduct` form.
- **Data Lifecycle**: `beforeFill` pre-populates existing selections from `product_label_value` pivot table; `afterUpdate` syncs selections upon save.

---

## 8. Guidance for AI Agents & Human Developers

> [!IMPORTANT]
> 1. **No Aimeos Components**: This codebase uses **Lunar PHP**. Do not re-introduce Aimeos packages, Blade views, or `airoute()` calls.
> 2. **Filament v4 Syntax**: Table actions MUST be imported from `Filament\Actions\*` (e.g. `Filament\Actions\EditAction`), NOT `Filament\Tables\Actions\*`. Layout sections MUST be imported from `Filament\Schemas\Components\Section`.
> 3. **Stock & Order Management**: When processing orders via Eloquent in custom API endpoints, update variant stock manually using `$variant->decrement('stock', $qty)`.
> 4. **Headless Pattern**: Keep Next.js frontend and Laravel backend decoupled. Any admin features belong in `:8000/lunar`, and any customer storefront features belong in `:3000`.
