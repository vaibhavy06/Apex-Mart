# 🛒 ApexMart — Production-Grade Full-Stack E-Commerce Platform

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live_Demo-000000.svg?style=flat&logo=vercel)](https://apexmart-ecommerce.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue.svg?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg?style=flat&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg?style=flat&logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-4.19-lightgrey.svg?style=flat&logo=express)](https://expressjs.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-5.14-2D3748.svg?style=flat&logo=prisma)](https://www.prisma.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.7-010101.svg?style=flat&logo=socket.io)](https://socket.io/)
[![Swagger OpenAPI](https://img.shields.io/badge/Swagger-OpenAPI_3.0-85EA2D.svg?style=flat&logo=swagger)](https://swagger.io/)
[![Docker Ready](https://img.shields.io/badge/Docker-Compose-2496ED.svg?style=flat&logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> 🚀 **Live Demo**: **[https://apexmart-ecommerce.vercel.app](https://apexmart-ecommerce.vercel.app)**
> 
> **ApexMart** is an enterprise-grade, full-stack multi-vendor e-commerce platform architected to mirror modern e-commerce giants like Amazon and Flipkart. Built with high performance, scalability, and clean modular code in mind, it provides a seamless shopping experience for customers, an operational workspace for sellers, and sales telemetry for administrators.

---

## 📑 Table of Contents

- [✨ Key Features](#-key-features)
  - [🛍️ Customer Storefront](#-customer-storefront)
  - [🏢 Multi-Role Portals & RBAC](#-multi-role-portals--rbac)
  - [⚡ Real-Time Telemetry & WebSockets](#-real-time-telemetry--websockets)
  - [💳 Payment Gateways & Invoicing](#-payment-gateways--invoicing)
  - [🛡️ Security & Enterprise Architecture](#-security--enterprise-architecture)
- [🏛️ System Architecture](#-system-architecture)
  - [1. High-Level Architecture Diagram](#1-high-level-architecture-diagram)
  - [2. Order Lifecycle State Machine](#2-order-lifecycle-state-machine)
  - [3. Real-Time WebSocket Event Flow](#3-real-time-websocket-event-flow)
  - [4. Authentication & Token Lifecycle](#4-authentication--token-lifecycle)
- [🗄️ Database Architecture & ERD](#-database-architecture--erd)
- [🛠️ Tech Stack](#-tech-stack)
- [📂 Monorepo Project Structure](#-monorepo-project-structure)
- [🚀 Quick Start & Installation](#-quick-start--installation)
  - [Prerequisites](#prerequisites)
  - [Step 1: Clone Repository](#step-1-clone-repository)
  - [Step 2: Install Dependencies](#step-2-install-dependencies)
  - [Step 3: Configure Environment Variables](#step-3-configure-environment-variables)
  - [Step 4: Database Setup & Seeding](#step-4-database-setup--seeding)
  - [Step 5: Start Development Servers](#step-5-start-development-servers)
- [🐳 Docker Containerization](#-docker-containerization)
- [🔑 Demo Credentials & Test Accounts](#-demo-credentials--test-accounts)
- [🎟️ Promo Coupons (Seeded)](#-promo-coupons-seeded)
- [📡 REST API Documentation & Swagger](#-rest-api-documentation--swagger)
- [🧪 Automated Testing & Quality Assurance](#-automated-testing--quality-assurance)
- [🌐 Production Deployment](#-production-deployment)
- [📄 License & Authors](#-license--authors)

---

## ✨ Key Features

### 🛍️ Customer Storefront
- **Dynamic Catalog & Facet Search**: Real-time keyword search, multi-category hierarchies, dynamic brand filters, price range sliders, minimum rating filters, and in-stock toggles.
- **Product Details & SKU Variant Selector**: High-resolution image galleries, dynamic price updates per variant selection (color, storage, size), stock status badges, and expandable technical specifications.
- **Persistent Cart & Wishlist**: Real-time cart calculations (subtotal, dynamic shipping rules, GST tax computation, discounts), optimistic UI updates, and seamless synchronization between guest sessions and authenticated user accounts.
- **Discount & Promo Engine**: Real-time coupon validation with minimum order value enforcement, usage limits, and expiration tracking (e.g., `APEXFIRST`, `MEGA500`, `TECH20`).
- **Verified Customer Reviews**: 5-star rating breakdowns, verified purchaser badges, review helpfulness upvoting, and photo attachments.
- **Multi-Address Management**: Saved shipping addresses with default address designation, state/postal code validation, and address type labeling (Home/Office).

### 🏢 Multi-Role Portals & RBAC
- **Customer Portal**: Comprehensive order history, cancellation of unfulfilled orders, printable GST tax invoices, profile updates, and in-app notifications.
- **Seller Dashboard**:
  - Live revenue analytics, total order counts, and low-stock alerts.
  - Full Product CRUD with SKU generation, multi-tier pricing, inventory allocation, and image asset management.
  - Multi-seller order fulfillment workflow (Pending → Confirmed → Packed → Shipped → Delivered).
- **Admin Command Center**:
  - Platform-wide GMV (Gross Merchandise Value), net revenue, and user growth telemetry.
  - Interactive **Recharts** monthly revenue & order volume visual charts.
  - User role management (promoting/demoting users across `CUSTOMER`, `SELLER`, and `ADMIN`).
  - Platform-wide promo coupon creation and lifecycle manager.

### ⚡ Real-Time Telemetry & WebSockets
- Powered by **Socket.io** with scoped rooms:
  - `user:{userId}`: Instant dispatch notifications for status changes, promotions, and system alerts.
  - `order:{orderId}`: Live courier tracking timeline transitions (`PLACED` ➔ `CONFIRMED` ➔ `PACKED` ➔ `SHIPPED` ➔ `OUT_FOR_DELIVERY` ➔ `DELIVERED`).

### 💳 Payment Gateways & Invoicing
- **Stripe**: Complete PaymentIntent API integration with client secret exchange.
- **Razorpay**: Multi-currency checkout order generation with HMAC-SHA256 signature verification.
- **Cash on Delivery (COD)**: Zero-friction checkout option with instant order confirmation.
- **Automated GST Invoices**: Detailed tax invoice generator displaying HSN codes, IGST/CGST/SGST breakdowns, seller GSTIN numbers, and downloadable/printable formats.

### 🛡️ Security & Enterprise Architecture
- **JWT Authentication**: Short-lived Access Tokens (15m) paired with rotating Refresh Tokens (7d) stored securely.
- **Password Security**: Salted password hashing with `bcryptjs` (10 salt rounds).
- **Security Middlewares**: `helmet` header protections, `cors` domain whitelisting, `express-rate-limit` DDoS prevention, and `compression` for payload optimization.
- **Data Validation**: Strict runtime schema validation using `zod` for API payloads.
- **Structured Logging**: Timestamped logging with `winston` and HTTP request profiling via `morgan`.

---

## 🏛️ System Architecture

### 1. High-Level Architecture Diagram

```mermaid
graph TB
    subgraph ClientLayer ["Client Layer (Vite + React + Tailwind)"]
        UI["React 18 SPA (React Router v6)"]
        State["Zustand Store (Auth / Cart / UI)"]
        Query["TanStack React Query"]
        SocketClient["Socket.io Client"]
    end

    subgraph Gateway ["Reverse Proxy / Load Balancer"]
        Nginx["Nginx / Vercel Edge Router"]
    end

    subgraph ServerLayer ["Backend API Layer (Express + TypeScript)"]
        App["Express.js Server Application"]
        Middlewares["Helmet | CORS | RateLimiter | AuthJWT | ErrorHandler"]
        Routers["REST API Routers (/api/v1)"]
        Controllers["Controllers & Business Logic"]
        SocketServer["Socket.io Server (Rooms: user, order)"]
    end

    subgraph DataLayer ["Data & Persistence Layer"]
        Prisma["Prisma ORM Client"]
        Postgres[(PostgreSQL / SQLite Database)]
        Redis[(Redis Cache & Session Store)]
    end

    subgraph ExternalServices ["External Cloud Services"]
        Stripe["Stripe Payments API"]
        Razorpay["Razorpay API"]
        Cloudinary["Cloudinary / File CDN"]
        SMTP["Nodemailer / SMTP Service"]
    end

    UI --> State
    UI --> Query
    UI --> SocketClient
    Query --> Nginx
    SocketClient <--> Nginx
    Nginx --> App
    App --> Middlewares
    Middlewares --> Routers
    Routers --> Controllers
    Controllers --> Prisma
    Controllers --> Redis
    Controllers --> SocketServer
    Prisma --> Postgres
    Controllers --> Stripe
    Controllers --> Razorpay
    Controllers --> SMTP
    Controllers --> Cloudinary
```

---

### 2. Order Lifecycle State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Customer Places Order (Stripe/Razorpay/COD)
    PENDING --> CANCELLED: Customer cancels / Payment Fails
    PENDING --> CONFIRMED: Payment Verified / COD Acknowledged
    CONFIRMED --> PACKED: Seller packs item in warehouse
    PACKED --> SHIPPED: Handed over to logistics carrier (AWB assigned)
    SHIPPED --> OUT_FOR_DELIVERY: Local dispatch hub reached
    OUT_FOR_DELIVERY --> DELIVERED: Customer receives shipment (OTP / Sign)
    CONFIRMED --> CANCELLED: Out of stock / Seller cancellation
    DELIVERED --> [*]
    CANCELLED --> [*]
```

---

### 3. Real-Time WebSocket Event Flow

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Customer Browser
    participant ClientSocket as Socket.io Client
    participant Server as Express + Socket.io Server
    actor Seller as Seller Dashboard

    Customer->>ClientSocket: Connect & authenticate
    ClientSocket->>Server: emit("join_user_room", userId)
    ClientSocket->>Server: emit("join_order_room", orderId)
    Server-->>ClientSocket: Acknowledge room membership

    Note over Seller, Server: Seller updates status to SHIPPED
    Seller->>Server: PUT /api/orders/{id}/status { status: "SHIPPED" }
    Server->>Server: Update DB via Prisma & Record OrderStatusHistory
    Server->>ClientSocket: broadcast to "order:{orderId}" -> emit("order_status_updated", data)
    Server->>ClientSocket: broadcast to "user:{userId}" -> emit("new_notification", data)
    ClientSocket->>Customer: Trigger React Toast & Update Order Tracking UI in Real-Time
```

---

### 4. Authentication & Token Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Client as React Client (Zustand + Axios)
    participant API as Express API Server
    participant DB as Database (Prisma)

    User->>Client: Enters credentials (email, password)
    Client->>API: POST /api/auth/login
    API->>DB: Query user & verify bcrypt hash
    API-->>Client: Returns Access Token (15m) + Sets HTTP-Only Refresh Cookie (7d)
    Client->>Client: Store Access Token in Zustand Memory & Attach to Axios Headers

    Note over Client, API: Access Token expires after 15 minutes...
    Client->>API: GET /api/orders (with expired token)
    API-->>Client: 401 Unauthorized (TokenExpiredError)
    Client->>API: POST /api/auth/refresh (with Refresh Token)
    API->>API: Verify Refresh Token signature & User validity
    API-->>Client: New Access Token (15m)
    Client->>API: Replays original GET /api/orders request
    API-->>Client: 200 OK + Orders Data
```

---

## 🗄️ Database Architecture & ERD

ApexMart uses **Prisma ORM** with support for **PostgreSQL** in production and **SQLite** for rapid zero-dependency local development.

```mermaid
erDiagram
    User ||--o| SellerProfile : "owns"
    User ||--o{ Address : "has"
    User ||--o{ Order : "places"
    User ||--o| Cart : "maintains"
    User ||--o| Wishlist : "maintains"
    User ||--o{ Review : "writes"
    User ||--o{ Notification : "receives"
    User ||--o{ AuditLog : "triggers"

    SellerProfile ||--o{ Product : "publishes"
    SellerProfile ||--o{ Order : "fulfills"

    Category ||--o{ Category : "parent_of"
    Category ||--o{ Product : "categorizes"

    Product ||--o{ ProductVariant : "has"
    Product ||--o{ ProductImage : "showcases"
    Product ||--o{ Review : "receives"
    Product ||--o{ CartItem : "in"
    Product ||--o{ WishlistItem : "in"
    Product ||--o{ OrderItem : "in"

    ProductVariant ||--o{ Inventory : "tracked_in"
    ProductVariant ||--o{ CartItem : "variant_of"
    ProductVariant ||--o{ OrderItem : "variant_of"

    Cart ||--o{ CartItem : "contains"
    Wishlist ||--o{ WishlistItem : "contains"

    Order ||--o{ OrderItem : "contains"
    Order ||--o{ OrderStatusHistory : "tracked_by"
    Order ||--o{ Payment : "settled_via"
    Address ||--o{ Order : "delivers_to"
    Coupon ||--o{ Order : "applied_to"

    Review ||--o{ ReviewImage : "attaches"
```

### Core Entity Overview:
| Entity | Description | Key Attributes |
| :--- | :--- | :--- |
| `User` | Platform account | `id`, `email`, `passwordHash`, `name`, `role` (CUSTOMER, SELLER, ADMIN) |
| `SellerProfile` | Merchant profile | `id`, `userId`, `storeName`, `gstin`, `pan`, `rating`, `totalSales` |
| `Category` | Hierarchical catalog taxonomy | `id`, `name`, `slug`, `iconName`, `parentId` (Self-relation) |
| `Product` | Catalog product | `id`, `sellerId`, `categoryId`, `title`, `slug`, `price`, `discountPrice`, `specs` |
| `ProductVariant` | SKU-specific variant | `id`, `productId`, `sku`, `title`, `price`, `discountPrice`, `stock`, `attributes` |
| `Inventory` | Physical warehouse stock | `id`, `variantId`, `quantity`, `reserved`, `location` |
| `Cart` / `CartItem` | Shopping basket & items | `id`, `userId`, `sessionId`, `couponCode`, `quantity` |
| `Wishlist` | Saved favorite products | `id`, `userId`, `productId` |
| `Order` | Customer purchase order | `id`, `orderNumber`, `userId`, `sellerId`, `status`, `subtotal`, `tax`, `totalAmount` |
| `OrderItem` | Snapshot line item in order | `id`, `orderId`, `productId`, `variantId`, `title`, `sku`, `price`, `quantity` |
| `OrderStatusHistory` | Audit timeline of statuses | `id`, `orderId`, `status`, `comment`, `createdBy`, `createdAt` |
| `Payment` | Gateway payment ledger | `id`, `orderId`, `provider` (STRIPE, RAZORPAY, COD), `transactionId`, `status` |
| `Coupon` | Discount promotion code | `id`, `code`, `discountType`, `discountValue`, `minOrderValue`, `validUntil` |
| `Review` | Customer product rating | `id`, `productId`, `userId`, `rating`, `title`, `comment`, `isVerifiedPurchase` |
| `Notification` | In-app user notifications | `id`, `userId`, `title`, `message`, `type`, `isRead`, `data` |
| `AuditLog` | Security & activity audit trail | `id`, `userId`, `action`, `entity`, `ipAddress`, `metadata` |

---

## 🛠️ Tech Stack

```
                                    ┌────────────────────────────────────────────────────────┐
                                    │                     APEXMART STACK                     │
                                    └────────────────────────────────────────────────────────┘
                  FRONTEND                                 BACKEND                                DEVOPS & DB
       ┌────────────────────────────┐           ┌────────────────────────────┐           ┌────────────────────────────┐
       │ • React 18 (TypeScript)    │           │ • Node.js (v18+) & Express │           │ • PostgreSQL 16 / SQLite   │
       │ • Vite 5 Build Tool        │           │ • TypeScript 5             │           │ • Prisma ORM 5.14          │
       │ • TailwindCSS 3.4          │           │ • Socket.io 4.7 (WS)       │           │ • Redis 7 (Caching)        │
       │ • TanStack React Query v5  │           │ • JWT & Bcryptjs Auth      │           │ • Docker & Docker Compose  │
       │ • Zustand (State Mgmt)     │           │ • Stripe & Razorpay SDKs   │           │ • Swagger UI (OpenAPI 3.0) │
       │ • Lucide React & Framer    │           │ • Zod Schema Validation    │           │ • Winston & Morgan Logging │
       │ • Recharts Data Analytics  │           │ • Multer / File Handling   │           │ • Vercel Serverless Ready  │
       └────────────────────────────┘           └────────────────────────────┘           └────────────────────────────┘
```

---

## 📂 Monorepo Project Structure

```
Apex-Mart/
├── .env.example               # Root unified environment configuration template
├── docker-compose.yml         # Multi-container orchestration (Postgres, Redis, Server, Client)
├── package.json               # Monorepo root npm workspaces configuration
├── vercel.json                # Vercel serverless deployment specification
│
├── api/                       # Serverless API wrapper for Vercel deployment
│   └── index.ts
│
├── server/                    # 🚀 Backend Node.js & Express Application
│   ├── Dockerfile             # Production container definition for backend
│   ├── tsconfig.json          # TypeScript configuration
│   ├── package.json           # Server dependencies & scripts
│   ├── prisma/
│   │   ├── schema.prisma      # Active Prisma Schema (SQLite / PostgreSQL)
│   │   ├── schema.postgres.prisma # Production PostgreSQL Schema definition
│   │   └── seed.ts            # Enterprise mock data seeder (Users, Products, Orders, Reviews)
│   ├── src/
│   │   ├── app.ts             # Express application initialization & middleware stack
│   │   ├── server.ts          # HTTP & Socket.io server entry point
│   │   ├── config/            # Environment (Zod validated), Prisma, Logger, Swagger, Sockets
│   │   ├── controllers/       # Controller handlers for all domain entities
│   │   ├── middleware/        # Authentication, RBAC, Error Handler, Logging, Uploads
│   │   ├── routes/            # REST API route definitions with OpenAPI JSDoc comments
│   │   ├── services/          # Core business services (Auth, Catalog, Cart, Order, Payment, etc.)
│   │   ├── types/             # TypeScript interfaces, DTOs, and Enums
│   │   ├── utils/             # Helper utilities (Tokens, Tax Calculator, Responses)
│   │   └── validations/       # Zod validation schemas for all incoming requests
│   └── tests/                 # Automated API test suites (Auth, Catalog, Checkout, Payments)
│
└── client/                    # 💻 Frontend React 18 & Vite SPA
    ├── Dockerfile             # Multi-stage production container build (Nginx)
    ├── index.html             # HTML entry point with modern web fonts
    ├── vite.config.ts         # Vite bundler configuration
    ├── tailwind.config.js     # Design system, custom colors, animations, and typography
    ├── package.json           # Frontend dependencies & scripts
    └── src/
        ├── App.tsx            # Main routing tree, layout scaffolding, and route guards
        ├── main.tsx           # React DOM root entry with React Query & Toast Providers
        ├── index.css          # Tailwind directives, custom glassmorphism utilities & scrollbars
        ├── components/
        │   ├── auth/          # AuthModal, ProtectedRoute, RoleGuards
        │   ├── cart/          # CartDrawer, CartItemRow, OrderSummary
        │   ├── catalog/       # ProductCard, CategoryBar, FilterSidebar, RatingStars
        │   ├── checkout/      # AddressSelector, PaymentMethodRadio, OrderReviewStep
        │   ├── layout/        # Navbar, Footer, MobileNav, SearchBar
        │   ├── notifications/ # NotificationDropdown, BadgeCounter
        │   ├── reviews/       # ReviewList, WriteReviewModal, RatingDistributionBar
        │   └── seo/           # Dynamic Document Title & Meta Tags (SEO)
        ├── pages/
        │   ├── ProductListPage.tsx     # Full faceted catalog search & filtering
        │   ├── ProductDetailPage.tsx   # Image gallery, SKU selection, specs & reviews
        │   ├── CartPage.tsx            # Full-page shopping cart with coupon application
        │   ├── CheckoutPage.tsx        # Multi-step checkout with Stripe & Razorpay
        │   ├── OrderConfirmationPage.tsx # Immediate post-purchase success confirmation
        │   ├── OrdersPage.tsx          # Order history list with tracking links
        │   ├── OrderTrackingPage.tsx   # Live visual order tracking timeline with WebSockets
        │   ├── InvoicePage.tsx         # Printable & downloadable GST Tax Invoice
        │   ├── WishlistPage.tsx        # Saved items with 1-click move-to-cart
        │   ├── ProfilePage.tsx         # Profile settings & saved address book manager
        │   ├── seller/
        │   │   └── SellerDashboardPage.tsx # Seller inventory, order fulfillment & stats
        │   └── admin/
        │       └── AdminDashboardPage.tsx  # Platform analytics, Recharts, user role manager
        ├── services/          # Axios API clients & WebSocket socket.io singleton
        ├── store/             # Zustand state stores (useAuthStore, useCartStore, useUIStore)
        └── types/             # Shared frontend TypeScript typings
```

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher (or `pnpm` / `yarn`)
- **Git** installed
- *(Optional)* **Docker & Docker Compose** for containerized database services.

---

### Step 1: Clone Repository
```bash
git clone https://github.com/vaibhavy06/Apex-Mart.git
cd Apex-Mart
```

---

### Step 2: Install Dependencies
Install all root, backend, and frontend dependencies with a single command using npm workspaces:
```bash
npm install
```

---

### Step 3: Configure Environment Variables
Create the `.env` file in the root directory (or use `.env.example` as a template):

```bash
# On Windows (PowerShell):
Copy-Item .env.example .env

# On macOS/Linux:
cp .env.example .env
```

Ensure your `.env` contains the required keys:
```ini
# Server Environment
NODE_ENV=development
PORT=5000
API_PREFIX=/api
CLIENT_URL=http://localhost:5173

# Database (SQLite default for zero-config local development)
DATABASE_URL="file:./dev.db"

# JWT Secrets
JWT_ACCESS_SECRET=super_secret_access_jwt_key_for_ecommerce_app_2026_dev
JWT_REFRESH_SECRET=super_secret_refresh_jwt_key_for_ecommerce_app_2026_dev
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Payment Gateways (Mock / Test Keys)
STRIPE_SECRET_KEY=sk_test_51MockStripeKeyForTestingEcommerce1234567890abcdef
STRIPE_WEBHOOK_SECRET=whsec_mock_stripe_webhook_secret_for_testing
RAZORPAY_KEY_ID=rzp_test_mockKeyId12345
RAZORPAY_KEY_SECRET=mockRazorpayKeySecret12345

# Client Envs (Vite)
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME="ApexMart"
```

---

### Step 4: Database Setup & Seeding
Initialize the database, run Prisma migrations, and populate the database with rich test catalog products, demo orders, reviews, coupons, and role-based accounts:

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run prisma:push --workspace=server

# Seed test database with products, users, orders, and reviews
npm run db:seed
```

*(Optional)* Launch **Prisma Studio** to inspect database tables in a visual GUI:
```bash
npm run db:studio
# Accessible at: http://localhost:5555
```

---

### Step 5: Start Development Servers
Start both the **Backend API Server** and **Frontend React Client** concurrently:

```bash
npm run dev
```

| Service | URL | Description |
| :--- | :--- | :--- |
| **Frontend Application** | [`http://localhost:5173`](http://localhost:5173) | Vite React Storefront & Portals |
| **Backend REST API** | [`http://localhost:5000/api`](http://localhost:5000/api) | Express API Root |
| **Interactive API Docs** | [`http://localhost:5000/api/docs`](http://localhost:5000/api/docs) | Swagger OpenAPI 3.0 UI |
| **Health Check Endpoint** | [`http://localhost:5000/api/health`](http://localhost:5000/api/health) | System health & service status |

---

## 🐳 Docker Containerization

Run the entire platform including **PostgreSQL**, **Redis**, **Node API Server**, and **Nginx Client** with Docker Compose:

```bash
# Build and launch all container services in background
npm run docker:up
# Or: docker-compose up -d --build

# View real-time container logs
npm run docker:logs

# Teardown containers
npm run docker:down
```

---

## 🔑 Demo Credentials & Test Accounts

The seed script (`npm run db:seed`) creates pre-configured accounts with realistic order histories and permissions:

| Role | Email Address | Password | Description & Permissions |
| :--- | :--- | :--- | :--- |
| 🛡️ **Administrator** | `admin@shop.com` | `Admin@123456` | Platform metrics, Recharts sales analytics, user role promotions, coupon creation. |
| 🏬 **Seller (Electronics)** | `seller@shop.com` | `Seller@123456` | *Apex Electronics Hub* store owner. Product publishing, stock manager, order dispatching. |
| 👗 **Seller (Fashion)** | `fashion_seller@shop.com` | `Seller@123456` | *Ananya Fashion Hub* store owner. Catalog & inventory controls. |
| 👤 **Customer 1** | `customer@shop.com` | `Customer@123456` | Rahul Verma. Active orders, live tracking timeline, saved addresses, wishlist. |
| 👤 **Customer 2** | `sneha@shop.com` | `Customer@123456` | Sneha Patel. Customer storefront profile. |

> 💡 **Tip**: Click the **"Demo 1-Click Login"** button on the homepage to instantly authenticate as any of these roles without typing credentials!

---

## 🎟️ Promo Coupons (Seeded)

Test the discount engine during checkout using these active promo codes:

| Promo Code | Discount | Min Order Value | Description |
| :--- | :--- | :--- | :--- |
| `APEXFIRST` | **₹1,000 Flat OFF** | ₹5,000 | Welcome promotion for new buyers |
| `MEGA500` | **₹500 Flat OFF** | ₹2,500 | Sitewide shopping discount |
| `TECH20` | **20% Percentage OFF** (Max ₹5,000) | ₹10,000 | Electronics & flagship gadget discount |

---

## 📡 REST API Documentation & Swagger

ApexMart provides an interactive **Swagger OpenAPI 3.0** documentation interface available at [`http://localhost:5000/api/docs`](http://localhost:5000/api/docs).

### API Endpoints Summary

#### 🔐 Authentication & Profile (`/api/auth`)
- `POST /api/auth/register` — Register a new account (`CUSTOMER` or `SELLER`).
- `POST /api/auth/login` — Authenticate with email/password (returns JWT tokens).
- `POST /api/auth/refresh` — Refresh expired access token using refresh token.
- `POST /api/auth/logout` — Invalidate refresh session and logout.
- `GET  /api/auth/me` — Retrieve currently logged-in user profile.
- `PUT  /api/auth/profile` — Update user profile details.
- `PUT  /api/auth/change-password` — Update user password.
- `POST /api/auth/forgot-password` — Request password reset email.
- `POST /api/auth/reset-password` — Reset password using token.
- `POST /api/auth/google` — Sign-in / Sign-up via Google OAuth.

#### 📦 Catalog & Categories (`/api`)
- `GET /api/products` — Filterable, sortable, paginated product search.
- `GET /api/products/featured` — Curated flagship featured products.
- `GET /api/products/trending` — Top-selling and highly rated products.
- `GET /api/products/filters` — Dynamic facet aggregation (brands, price range).
- `GET /api/products/:slug` — Full product details with variants, images, and reviews.
- `GET /api/categories` — Full nested category tree.
- `GET /api/categories/:slug` — Products and details for a specific category.

#### 🛒 Shopping Cart (`/api/cart`)
- `GET    /api/cart` — Get current cart with line item calculations and tax breakdown.
- `POST   /api/cart/items` — Add product variant to cart.
- `PUT    /api/cart/items/:id` — Update line item quantity.
- `DELETE /api/cart/items/:id` — Remove item from cart.
- `DELETE /api/cart/clear` — Empty shopping cart.
- `POST   /api/cart/coupon` — Validate and apply promotional discount coupon.
- `DELETE /api/cart/coupon` — Remove active coupon.
- `POST   /api/cart/sync` — Merge guest cart items into authenticated user account.

#### 💳 Checkout & Payments (`/api/checkout` & `/api/payments`)
- `POST /api/checkout/summary` — Generate validated checkout pricing summary.
- `POST /api/payments/stripe/create-intent` — Create Stripe PaymentIntent.
- `POST /api/payments/razorpay/create-order` — Initialize Razorpay order.
- `POST /api/payments/razorpay/verify` — Verify Razorpay payment signature & confirm order.
- `POST /api/payments/cod/confirm` — Confirm Cash on Delivery order.

#### 📋 Orders & Logistics (`/api/orders`)
- `GET /api/orders` — List authenticated customer orders.
- `GET /api/orders/:orderNumber` — Retrieve order tracking details and timeline.
- `GET /api/orders/:orderNumber/invoice` — Retrieve GST Tax Invoice metadata.
- `PUT /api/orders/:id/cancel` — Cancel an unfulfilled order.
- `PUT /api/orders/:id/status` — Update order fulfillment state (*Seller/Admin only*).

#### ⭐ Reviews (`/api/reviews`)
- `GET    /api/reviews/product/:productId` — Paginated reviews and ratings for a product.
- `POST   /api/reviews` — Submit a verified purchase review.
- `PUT    /api/reviews/:id` — Edit customer review.
- `DELETE /api/reviews/:id` — Delete review.
- `POST   /api/reviews/:id/helpful` — Upvote helpfulness of a review.

#### ❤️ Wishlist & 📍 Addresses (`/api/wishlist` & `/api/addresses`)
- `GET    /api/wishlist` — Retrieve customer wishlist.
- `POST   /api/wishlist/toggle/:productId` — Add/remove item from wishlist.
- `POST   /api/wishlist/move-to-cart/:productId` — Move item from wishlist to cart.
- `GET    /api/addresses` — List saved customer shipping addresses.
- `POST   /api/addresses` — Save new delivery address.
- `PUT    /api/addresses/:id` — Edit saved address.
- `PUT    /api/addresses/:id/default` — Set default shipping address.
- `DELETE /api/addresses/:id` — Remove address.

#### 🏬 Seller Workspace (`/api/seller`)
- `GET    /api/seller/dashboard` — Seller store analytics, revenue, and order metrics.
- `GET    /api/seller/products` — List products published by the seller.
- `POST   /api/seller/products` — Create new product with variants and images.
- `PUT    /api/seller/products/:id` — Update seller product information.
- `DELETE /api/seller/products/:id` — Archive product.
- `GET    /api/seller/orders` — List customer orders containing seller's items.

#### 🛡️ Administrator Panel (`/api/admin`)
- `GET  /api/admin/metrics` — Overall GMV, order volume, active sellers, and user counts.
- `GET  /api/admin/sales-analytics` — Monthly revenue time-series data for Recharts charts.
- `GET  /api/admin/users` — List platform users with search and filtering.
- `PUT  /api/admin/users/:id/role` — Promote or demote user permissions.
- `GET  /api/admin/coupons` — List all platform promo coupons.
- `POST /api/admin/coupons` — Create new promo coupon code.

#### 🔔 Notifications & Health (`/api/notifications` & `/api/health`)
- `GET /api/notifications` — Get user notifications and unread badge count.
- `PUT /api/notifications/:id/read` — Mark notification as read.
- `PUT /api/notifications/read-all` — Mark all notifications as read.
- `GET /api/health` — System uptime and database connection status.

---

## 🧪 Automated Testing & Quality Assurance

ApexMart includes automated end-to-end integration and API unit test suites covering the critical shopping journey:

```bash
# Run all backend automated tests
npm test

# Run tests individually:
npm run test --workspace=server

# Run TypeScript static typechecking across all packages
npm run typecheck
```

### Test Suites Included:
- `tests/auth.test.ts` — User registration, login, token refresh, password changes, and RBAC guards.
- `tests/catalog.test.ts` — Faceted search, filtering, category navigation, and slug lookups.
- `tests/checkout.test.ts` — Price calculation, GST tax computation, shipping rules, and coupon discounts.
- `tests/payment.test.ts` — Payment flow simulation (Stripe, Razorpay, COD) and order creation.

---

## 🌐 Production Deployment

### Option A: Vercel (Serverless Full-Stack)
ApexMart is pre-configured for **Vercel** with the included `vercel.json` and `api/index.ts` serverless adapter.
1. Fork or push your repository to GitHub.
2. Import the project into **Vercel**.
3. Set your production environment variables in the Vercel Dashboard (`DATABASE_URL`, `JWT_ACCESS_SECRET`, etc.).
4. Deploy! Vercel automatically builds the client and bundles the backend API functions.

### Option B: VPS / Cloud (Docker Compose)
Deploy on any cloud provider (AWS EC2, DigitalOcean, GCP, Hetzner) in minutes:
```bash
git clone https://github.com/vaibhavy06/Apex-Mart.git
cd Apex-Mart
cp .env.example .env
# Edit .env with production secrets
docker-compose up -d --build
```

---

## 📄 License & Authors

This project is licensed under the **MIT License** — feel free to use, modify, and distribute for personal and commercial applications.

Developed with ❤️ by **[Vaibhav Yadav](https://github.com/vaibhavy06)**.

---

<div align="center">
  <sub>Built for performance, scalability, and exceptional user experiences. If you found this repository helpful, consider giving it a ⭐ on GitHub!</sub>
</div>
