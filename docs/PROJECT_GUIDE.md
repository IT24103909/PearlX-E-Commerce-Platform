# iNexa Project Guide

## Customer flow

Home → Category → Animated category experience → Product type → iPhone model → Compatible products → Product details → Add to cart → Checkout → Order → Track order

## Suggested IntelliJ setup

Open `backend/` as the Spring Boot module. Open `frontend/` in IntelliJ as the Node/React project. Run MongoDB separately with Docker or a local MongoDB service.

## First features to customize

### 1. Store branding
Edit the logo text in `frontend/src/components/Header.tsx` and visual variables in `frontend/src/styles.css`.

### 2. Products
Use the Admin page or seed data in:
`backend/src/main/java/com/inexa/store/config/DataSeeder.java`

### 3. Category-specific animation
The main category visual is in:
`frontend/src/pages/Shop.tsx`

Tempered Glass uses the glass fitting / impact-ring animation.
Back Covers use the 3D fitting animation.

### 4. Add more dynamic options
Insert more `ProductType` records through the admin API. The customer page automatically reads them from MongoDB.

## Notes

This repository is intentionally structured as a strong working foundation rather than a production payment/shipping platform. The payment method UI is ready for gateway integration, but no real payment processor is included.
