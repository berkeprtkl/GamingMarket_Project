# GamingMarket — Modern Full-Stack E-Commerce Platform

**GamingMarket** is a modern, secure, and bilingual (**EN / TR**) full-stack e-commerce platform built for gaming hardware, computer components, peripherals, and prebuilt gaming systems.

---

## Tech Stack

| Layer        | Technologies                                                                                                                                                      |
| :----------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Backend**  | Java 21, Spring Boot 3.1.4, Spring Web, Spring Data JPA, Spring Security, JWT (`jjwt 0.12.5`), Bean Validation, Springdoc OpenAPI (Swagger)                       |
| **Frontend** | React 18, Vite 5, Material UI v5, React Router v7, Axios                                                                                                          |
| **Database** | PostgreSQL (`ecommdb`)                                                                                                                                            |
| **Security** | Stateless JWT Auth, BCrypt password hashing, 15-minute account lockout after 5 failed attempts, 3-factor Admin Portal login, RBAC (`USER` / `ADMIN`), PII masking |

---

## System Architecture

The project follows a **layered REST architecture** with a decoupled Single Page Application (SPA) frontend:

```text
GamingMarket_FinalProject/
├── SourceCode/
│   ├── backend/                     # Spring Boot REST API (Port: 8080)
│   │   ├── src/main/java/com/example/ecomm/
│   │   │   ├── config/              # SecurityConfig, CorsConfig, DataInitializer
│   │   │   ├── security/            # JwtService, JwtAuthenticationFilter
│   │   │   ├── controller/          # Product, Auth, Wishlist, Review, Order, Support, Admin
│   │   │   ├── service/             # Business logic, @Transactional stock & order workflows
│   │   │   ├── repository/          # Spring Data JPA + JpaSpecificationExecutor
│   │   │   ├── model/               # Product, User, Order, OrderItem, Coupon, WishlistItem, Review, SupportTicket
│   │   │   ├── dto/                 # Request/Response Record DTOs and PageResponse
│   │   │   └── exception/           # BusinessException, ApiError, GlobalExceptionHandler
│   │   └── src/main/resources/      # application.properties (environment-variable driven)
│   ├── frontend/                    # React + Vite + MUI SPA (Port: 5173)
│   │   └── src/
│   │       ├── api/                 # Unified Axios client + JWT Bearer interceptor
│   │       ├── services/            # product, auth, wishlist, review, order, support, admin
│   │       ├── context/             # ThemeContext (Dark/Light), LanguageContext (EN/TR), Auth, Cart, Wishlist, Search
│   │       ├── i18n/                # Centralized EN / TR translation dictionary
│   │       ├── utils/               # pcCompatibility.js (PC Builder engine), errorMessages.js
│   │       ├── components/          # Header, Footer, ProductCard, ProductReviews, PasswordField, Skeleton
│   │       └── pages/               # Home, Category, ProductDetail, Cart, Checkout, Orders, PcBuilder,
│   │                                # Login, Register, ForgotPassword, Profile, Wishlist, AdminLogin, AdminDashboard
│   └── database/                    # PostgreSQL database backup
└── README.md
```

### Architectural Principles

- **Layered Backend Separation:** `Controller → Service → Repository → PostgreSQL`. Database entities are never exposed directly; all API payloads pass through typed `DTO` records.
- **Centralized Error Handling:** `GlobalExceptionHandler` returns structured machine-readable error codes (`ACCOUNT_LOCKED`, `INVALID_CREDENTIALS`, `ORDER_CANNOT_BE_CANCELLED_SHIPPED`, etc.), which the frontend dynamically translates into the active language (EN/TR).
- **Isolated Admin Console:** `/admin` and `/gm-portal/login` routes are completely isolated from storefront `Header`/`Footer` chrome, and administrator accounts are blocked from signing in via the public customer `/login` endpoint.

---

## Core Features

### 1. Storefront & Product Discovery

- **Modern Gaming UI:** Default Dark Gaming theme with instant Light mode toggle, responsive mobile Drawer menu, Hero Banner, Category Showcase, Skeleton loaders, and 404 page.
- **Bilingual Support:** One-click **EN / TR** switching across all UI labels, toasts, and server error messages.
- **Server-Side Search, Filtering & Pagination:** Powered by `JpaSpecificationExecutor` supporting full-text search, category/subcategory, brand, price range, stock availability, sorting, and pagination.

### 2. User Accounts & Security

- **Authentication & Password Reset:** Registration, login, email/phone format validation, show/hide password eye toggles, and simulated password reset flow.
- **Brute-Force Account Lockout:** Accounts are locked for 15 minutes after 5 consecutive failed login attempts; even valid credentials are rejected until the lock expires.
- **Protected Profile Editing:** Users can update full name, email, phone, address, and password (with double confirmation); every change requires verifying the current password.
- **Wishlist & Reviews:** Persistent favorites list and star-rated customer product reviews.

### 3. Real Orders, Coupons, Tracking & Cancellation

- **Transactional Checkout:** Prices are verified server-side, stock is atomically deducted, free shipping applies above `2,500 ₺`, and coupon codes are validated against minimum spend rules.
- **Order History & Tracking (`/orders`):** Public order-number tracking masks personal data (PII). Orders in `Paid` or `Processing` status can be cancelled with a required reason (automatically restoring stock); `Shipped` or `Delivered` orders cannot be cancelled and direct users to the 14-day return process.
- **Support Tickets (`/support`):** Customer support requests are persisted in PostgreSQL with generated `SUP-XXXXXX` ticket numbers.

### 4. PC Builder Wizard (`/pc-builder`)

- **Hardware Compatibility Engine:** Real-time validation for CPU ↔ Motherboard socket (`AM4`/`AM5`/`LGA1700`), Motherboard ↔ RAM generation (`DDR4`/`DDR5`), case form factor, and live PSU wattage meter.
- **Smart Budget & Purpose Auto-Builder:** Automatically assembles a compatible, in-stock rig from the live catalog based on target budget and use case (_Esports / High FPS_, _2K / 4K Gaming_, _Streaming & Workstation_), with one-click Add All to Cart.

### 5. Isolated Admin Console (`/gm-portal/login` → `/admin`)

- **3-Factor Admin Login:** Requires administrator email, password, and server-verified Security Key (`ADMIN_ACCESS_KEY`).
- **Management Modules:** KPI overview cards, low-stock alerts, Product/Stock CRUD, Order status management (including cancellation reasons), and Support Ticket status management.

---

## Key API Endpoints

| Method & Endpoint                                          | Access                 | Description                                                    |
| :--------------------------------------------------------- | :--------------------- | :------------------------------------------------------------- |
| `GET /api/products/search`, `/brands`, `/{id}`             | Public                 | Filtered/paginated catalog search, brands, and product details |
| `POST /api/auth/register`, `/login`, `/forgot-password`    | Public                 | Customer registration, login, and simulated password reset     |
| `POST /api/auth/admin-login`                               | Public                 | 3-factor administrator portal authentication                   |
| `GET/PUT /api/auth/me`                                     | `USER` / `ADMIN`       | Profile retrieval and password-confirmed profile update        |
| `GET/POST/DELETE /api/wishlist`                            | `USER` / `ADMIN`       | User favorites management                                      |
| `GET/POST /api/products/{id}/reviews`                      | GET Public / POST Auth | Product ratings and customer reviews                           |
| `POST /api/orders`, `GET /api/orders/track/{no}`           | Public                 | Order creation and PII-masked public order tracking            |
| `GET /api/orders/my`, `POST /api/orders/{id}/cancel`       | `USER` / `ADMIN`       | Order history and reason-based order cancellation              |
| `GET /api/coupons/validate`, `POST /api/support`           | Public                 | Coupon validation and support ticket submission                |
| `/api/admin/**` (`stats`, `products`, `orders`, `tickets`) | `ADMIN` Only           | Admin analytics, product CRUD, order & ticket management       |

---

## Setup & Running

### 1. Database (PostgreSQL)

1. Create a PostgreSQL database named `ecommdb` and restore `SourceCode/database/gamingmarket_db_backup.sql`.
2. Additional tables (`users`, `orders`, `order_items`, `coupons`, `wishlist_items`, `reviews`, `support_tickets`) are created automatically on startup via Hibernate (`ddl-auto=update`).

### 2. Backend (Spring Boot)

```powershell
cd SourceCode/backend
$env:DB_PASSWORD="your_postgres_password"
mvn spring-boot:run
```

- API Base URL: `http://localhost:8080` · Swagger UI: `http://localhost:8080/swagger-ui.html`
- Optional env vars: `DB_URL`, `DB_USERNAME`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_ACCESS_KEY`, `CORS_ALLOWED_ORIGINS` (see `SourceCode/backend/.env.example`).

### 3. Frontend (React + Vite)

```powershell
cd SourceCode/frontend
npm install
npm run dev
```

- Storefront: `http://localhost:5173` · PC Builder: `http://localhost:5173/pc-builder`

### Default Test Credentials

- **Admin Portal (`/gm-portal/login`):** `admin@gamingmarket.com` / `Admin123!` / Key: `GM-ADMIN-2026`
- **Test Coupons:** `GAMER10` (10% off, min `1,000 ₺`) · `WELCOME15` (15% off, min `2,500 ₺`)
