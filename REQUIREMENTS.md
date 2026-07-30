# Project Requirements: ZonBumi Frozen Food E-Commerce (Phase 1)

## 1. Scope & Architecture Overview
* **Workspace Structure:** Full-stack monorepo / workspace inside `zonbumi/`:
  * `zon-bumijaya-backend`: Laravel (latest stable) + LunarPHP + Filament Admin Hub.
  * `zon-bumijaya`: Next.js frontend (Buyer Storefront).
* **Execution Constraint:** Local-first prototype. Zero external 3rd-party API dependencies (no live payment gateways, SMS/WhatsApp APIs, or courier fleet APIs). All data, file storage, and business logic must run locally using local MySQL, local filesystem storage, and mock drivers.
* **Regional Context:** 
  * Target Market: Malaysia (Frozen & Cold-Chain Food).
  * Currency: MYR (Malaysian Ringgit).
  * Tax Engine: Configured for Malaysian SST (6% / 8% rules).

---

## 2. Buyer Frontend Pages & Features (Next.js: `zon-bumijaya`)

### 2.1 Homepage (`/`)
* **Header:** Brand Logo, Navigation menu, Cart drawer toggle button, and Postcode Serviceability Quick-Check bar.
* **Hero Section:** Promotional banners emphasizing fast cold-chain delivery and frozen freshness guarantees.
* **Featured Categories Grid:** Visual navigation shortcuts to product collections (e.g., Frozen Meats, Dim Sum, Seafood, Ready Meals).
* **Storage Info Banner:** Visual reference guide explaining storage temperature badges (`-18°C Deep Frozen` vs. `0-4°C Chilled`).
* **Product Carousel:** Showcase best-selling items equipped with quick "Add to Cart" actions.

### 2.2 Category & Search Page (`/categories/{slug}` or `/search`)
* **Category Hierarchy Tree:** Sidebar/top filter supporting parent and sub-category structures.
* **Product Grid:** Cards showing product image, title, price (MYR), SST inclusion indicator, stock status, and Storage Temperature badge.
* **Attribute Filters:** Refine products by Halal status, Certification (MeSTI), and Storage Temperature.
* **Sorting Options:** Sort by Price (Low to High), Newest, and Popularity.

### 2.3 Product Detail Page (PDP) (`/products/{slug}`)
* **Gallery:** Display high-resolution product imagery.
* **Product Info:** Display Name, Price (MYR), SKU, and Stock Availability.
* **Storage & Cert Badges:** Highlight badges for `Frozen (-18°C)` / `Chilled (0-4°C)`, `Halal`, and `MeSTI`.
* **Variant Selector:** Options to select weight or packaging sizes (e.g., 500g vs. 1kg).
* **Product Details Tabs:** Structured tabs for:
  - Description & Ingredients
  - Preparation & Thawing Instructions
  - Storage & Expiry Guidelines
* **Add to Cart Action:** Quantity selector paired with an "Add to Cart" button.

### 2.4 Postcode Serviceability Modal / Widget
* **UI Component:** Pop-up modal or bar featuring an input field for a 5-digit Malaysian postcode.
* **Backend API Check:** Query against the `serviceable_postcodes` backend database table via API.
* **Result States:**
  - *Serviceable:* "Great news! We deliver cold-chain to [Postcode]."
  - *Non-Serviceable:* "Sorry, cold-chain delivery is not available in [Postcode] yet."

### 2.5 Cart Drawer / Cart Page (`/cart`)
* **Line Item List:** Display thumbnail, title, selected variant, price, quantity controls, and delete button.
* **Minimum Order Value (MOV) Progress Bar:** Dynamic progress bar showing: *"Add RM [X] more for Free Cold-Chain Delivery!"*
* **Insulated Packaging Surcharge Toggle:** Checkbox option adding a +RM 8 fee (Styrofoam Box + Dry Ice) directly to cart line items.
* **Price Summary Breakdown:** Display Subtotal, Packaging Fee, Estimated SST (6%/8%), and Estimated Total in MYR.
* **Call to Action:** "Proceed to Checkout" button.

### 2.6 Checkout Page (`/checkout`)
* **Customer Details & Address:** Form capturing recipient name, phone number, full address, and 5-digit postcode.
* **Delivery Date & Time Slot Picker:** Interactive calendar date picker paired with time window selection (e.g., "10:00 AM - 1:00 PM" or "2:00 PM - 5:00 PM").
* **Shipping Selection:** Choose flat-rate local cold-chain shipping options.
* **Mock Payment Selection:** Manual/Offline payment driver (e.g., "Local Test / Manual Bank Transfer").
* **Order Review Column:** Summary breakdown showing Subtotal, Shipping, Surcharge, SST, and Grand Total.

### 2.7 Order Confirmation Page (`/orders/{id}/success`)
* **Order Summary:** Displays Order Number, Delivery Address, and reserved Delivery Date & Time Slot.
* **Payment Instructions:** Displays mock Manual Bank Transfer account details.
* **Storage Callout Box:** Notice reminding customers: *"Please ensure someone is available to store items in the freezer immediately upon delivery."*

### 2.8 Customer Account & Claims Portal (`/account/claims`)
* **Order History List:** Overview of past orders and their status.
* **Defrost Damage Claim Form:**
  - Order ID & Item selection inputs.
  - File upload for photo proof of defrosted/damaged items (uploaded to backend and stored locally in `storage/app/public/claims`).
  - Textarea field for delivery condition notes.
  - Submit claim button.

---

## 3. Admin Hub Pages & Features (Laravel / Lunar / Filament: `zon-bumijaya-backend`)

### 3.1 Admin Dashboard (`/admin`)
* **Metric Widgets:** Displays Total Sales (MYR), Order Count, Pending Orders, and Low Stock Items.
* **Urgent Alerts Widget:** Highlights Near-Expiry Stock warnings based on FEFO thresholds and Unreviewed Defrost Damage Claims.
* **Recent Orders Table:** Quick-view list of the 5 most recent orders.

### 3.2 Category (Collection) Management (`/admin/collections`)
* **Dynamic Category Builder:** Visual tree tool to add, edit, delete, and reorder categories and subcategories.
* **Category Details:** Manage category thumbnail, display title, description, and visibility toggle.

### 3.3 Product & Variant Management (`/admin/products`)
* **Product Form:** Manage Title, Description, Brand, and Category assignments.
* **Frozen Food Custom Attributes:** Configure Temperature Type (`Frozen -18°C`, `Chilled 0-4°C`), Preparation/Thawing Instructions text, and Halal / MeSTI Boolean flags.
* **Variant & Pricing Setup:** Manage SKU generation, multi-variant MYR pricing, and SST tax code assignments.

### 3.4 FEFO Inventory & Batch Management (`/admin/inventory`)
* **Batch Entry Table:** Link new stock batches to variants with `batch_number`, `expiry_date`, and `initial_quantity`.
* **FEFO Logic Engine:** Automatically deduct stock from the oldest active batch when an order is submitted.
* **Expiry Monitor:** Color-coded status indicators for stock expiring within 30, 60, or 90 days.

### 3.5 Order Management (`/admin/orders`)
* **Order Table & Filters:** Search and filter orders by status (Pending, Packing, Out for Delivery, Completed), delivery date, or postcode.
* **Order Detail Screen:** View customer details, line items, and requested Delivery Date & Time Slot.
* **Packing Slip Generator:** Print/view formatted packing lists designed for cold-room picking.
* **Status Updater:** Update order progression and log internal admin notes.

### 3.6 Serviceable Postcodes & Shipping Zones (`/admin/postcodes`)
* **Postcode Management UI:** Interfaces to add, edit, bulk-upload, or delete delivery postcodes.
* **Zone Pricing:** Set flat-rate delivery charges per local zone (e.g., Klang Valley vs. Outstation).

### 3.7 Defrost Claims Review (`/admin/claims`)
* **Claims List Table:** Overview table showing Claim Status (Pending, Approved, Rejected), Customer Name, Order ID, and submission timestamp.
* **Claim Review Screen:** Interface to inspect uploaded photos, read customer comments, and update claim status with an attached admin response note.

---

## 4. Strict Exclusions (Phase 1)
1. **No Stripe, ToyyibPay, or Billplz integration** — Mock Payment driver required.
2. **No WhatsApp or SMS gateway APIs** — System notifications must be logged to `storage/logs/laravel.log`.
3. **No Lalamove or courier fleet APIs** — Postcode lookups and flat-rate zones must rely strictly on internal database tables.

---

## 5. Required Deliverables
1. **Database Migrations & Seeders (Backend):** Seed demo categories, products, FEFO inventory batches, mock Malaysian postcodes, and tax configurations in `zon-bumijaya-backend`.
2. **Frontend Components & API Endpoints:** Next.js pages (`zon-bumijaya`) connected to backend API endpoints, alongside Filament admin resources on the backend covering all specified pages.
3. **Documentation:** An Implementation Plan and Walkthrough guide (`WALKTHROUGH.md`) showing how to run both applications locally and execute an end-to-end test order.