# PearlX — Premium iPhone & Accessories Store

A full-stack starter e-commerce application built with **Spring Boot + MongoDB + React + Vite**.

## Current architecture

- `backend/` — Spring Boot REST API
- `frontend/` — React + TypeScript + Vite UI
- `docker-compose.yml` — local MongoDB
- `docs/` — setup and API notes

The frontend includes:

- Premium homepage
- Dynamic category browsing
- Tempered Glass protection-type picker
- Back Cover style picker
- Product details
- Compatibility filtering
- Cart drawer + cart animation
- Checkout flow
- Order creation
- Order tracking UI
- Responsive mobile layout
- Admin login
- Admin product creation/deletion
- Admin category/type data view

The backend includes:

- MongoDB product/category/product-type storage
- Public product APIs
- Admin product/category/product-type APIs
- Order creation with stock decrement
- Order tracking
- Spring Security HTTP Basic for `/api/admin/**`
- Seed data for a fresh database

## Requirements

- Java 21+
- Maven 3.9+
- Node.js 20+
- npm
- MongoDB 8+ or Docker

## 1. Start MongoDB with Docker

From the project root:

```bash
docker compose up -d
```

## 2. Start the backend

```bash
cd backend
mvn spring-boot:run
```

Default API:

```text
http://localhost:8080/api
```

Default MongoDB:

```text
mongodb://localhost:27017/inexa
```

### Backend environment variables

```text
MONGODB_URI=mongodb://localhost:27017/inexa
FRONTEND_ORIGIN=http://localhost:5173
INEXA_ADMIN_USER=admin
INEXA_ADMIN_PASSWORD=admin123
```

Change the admin credentials before production.

## 3. Start the React frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

## 4. Admin

Open:

```text
http://localhost:5173
```

Click **Admin** in the footer.

Demo credentials:

```text
Username: admin
Password: admin123
```

The admin UI can create and delete products. The backend also provides update endpoints for products, categories and product types.

## Important design decision: dynamic category options

Product types are stored in MongoDB, so you can add options such as:

- Tempered Glass → Normal Clear
- Tempered Glass → Privacy
- Tempered Glass → Anti-Glare
- Tempered Glass → 9H Premium
- Back Covers → Silicone
- Back Covers → Clear
- Back Covers → Rugged
- Back Covers → MagSafe

without changing the React category-page code.

## Production roadmap

Before public launch, add:

1. JWT/session-based customer authentication
2. Real image upload storage such as Cloudinary/S3
3. Real payment gateway integration
4. Transaction-safe inventory updates
5. MongoDB indexes and search
6. Proper order/customer admin screens
7. Email/SMS/WhatsApp notifications
8. Shipping-provider integration
9. Rate limiting and audit logs
10. HTTPS, secrets management and deployment configuration

## API examples

Public:

```text
GET /api/products
GET /api/products?category=Tempered%20Glass
GET /api/products?category=Tempered%20Glass&type=Privacy
GET /api/product-types?category=Tempered%20Glass
POST /api/orders
GET /api/orders/{orderNumber}
```

Admin (HTTP Basic):

```text
GET    /api/admin/products
POST   /api/admin/products
PUT    /api/admin/products/{id}
DELETE /api/admin/products/{id}
GET    /api/admin/categories
POST   /api/admin/categories
GET    /api/admin/product-types
POST   /api/admin/product-types
GET    /api/admin/orders
PUT    /api/admin/orders/{id}/status?value=PACKED
```
