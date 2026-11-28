# iNexa API notes

Base URL: `http://localhost:8080/api`

## Public product APIs

`GET /products`

Optional query parameters:
- `category`
- `type`
- `model`

Examples:

```text
GET /api/products?category=Tempered%20Glass
GET /api/products?category=Tempered%20Glass&type=Privacy
GET /api/products?category=Back%20Covers&type=MagSafe
```

## Admin authentication

Admin endpoints use HTTP Basic authentication in this starter.

Demo environment:

```text
Username: admin
Password: admin123
```

Change these environment variables before production:

```text
INEXA_ADMIN_USER
INEXA_ADMIN_PASSWORD
```

## Admin product API

```text
GET    /api/admin/products
POST   /api/admin/products
PUT    /api/admin/products/{id}
DELETE /api/admin/products/{id}
```

## Category and product-type API

```text
GET /api/categories
GET /api/product-types?category=Tempered%20Glass

GET  /api/admin/categories
POST /api/admin/categories
PUT  /api/admin/categories/{id}
DELETE /api/admin/categories/{id}

GET  /api/admin/product-types
POST /api/admin/product-types
PUT  /api/admin/product-types/{id}
DELETE /api/admin/product-types/{id}
```

## Orders

`POST /api/orders` creates an order and decrements stock.

`GET /api/orders/{orderNumber}` returns the order for tracking.

Order status values used by the UI:

```text
PENDING
CONFIRMED
PACKED
SHIPPED
OUT FOR DELIVERY
DELIVERED
CANCELLED
```
