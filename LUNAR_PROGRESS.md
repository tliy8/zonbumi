# Zonbumi Timber Store - E-commerce Engine Progress

This document tracks the end-to-end development progress of the Zonbumi Storefront and Lunar PHP Backend.

## 🟢 Phase 1: Engine Foundation (COMPLETED)
- [x] Migrate backend from Aimeos to Lunar PHP v1.x
- [x] Run database migrations for Lunar core models
- [x] Seed foundational data (English language, USD currency, Webstore channel, Tax Zones)
- [x] Set up Filament Admin Hub for Lunar at `/lunar`
- [x] Configure Administrator Spatie Roles and Permissions
- [x] Customize Admin Panel branding to "Zonbumi Store"
- [x] Seed dummy products into Lunar database (LVL Beam, Wood Pallet, Finger Joint)

## 🟡 Phase 2: Headless API & Frontend Connection (PARTIAL)
- [x] Create backend `/api/products` route to expose Lunar catalog data as JSON
- [x] Set up Next.js 16 frontend with App Router & Next-Intl (i18n)
- [x] Build Shop Catalog Grid (`/shop`) that consumes the Lunar API
- [x] Build Product Detail Page (`/shop/[slug]`) with B2B mockups
- [x] Handle Next.js 15 asynchronous routing promises
- [ ] Setup Laravel Sanctum for API token issuance
- [ ] Build backend `/api/register` and `/api/login` endpoints
- [ ] Restrict `/api/products` to hide pricing and images if not authenticated

## 🔴 Phase 3: The Cart API (PENDING)
*Requires integrating Lunar's built-in `CartSession` manager to expose headless routes.*
- [ ] Build `POST /api/cart/add` route
- [ ] Build `GET /api/cart` route
- [ ] Build `PUT /api/cart/update` (change quantity) route
- [ ] Build `DELETE /api/cart/remove` route

## 🔴 Phase 4: Storefront Interactivity (PENDING)
*Requires connecting the Next.js frontend to the new Phase 2 & 3 APIs.*
- [ ] Build Next.js Registration & Login forms
- [ ] Implement global state (Zustand) to manage user session and cart data globally
- [ ] Build global Slide-out Cart Drawer UI
- [ ] Implement UI masking (blurring images/prices) when user is logged out

## 🔴 Phase 5: Checkout & Order Sync (PENDING)
- [ ] Build backend `POST /api/checkout` route to convert Cart into a Lunar Order
- [ ] Build Next.js Checkout UI flow
- [ ] Verify orders appear in the Lunar Admin Dashboard under "Orders"
