# Product Passport Front

Simple React app for Digital Product Passport.

Backend must run first: `http://localhost:8000`

## .env example

Create a file named `.env` in the project root:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

## How to run

1. Copy env file and install packages:

```bash
cp .env.example .env
npm install
```

2. Start the app:

```bash
npm run dev
```

3. Open the browser:

`http://localhost:5173`

## Screens

### Login

![Login](samples/login-page.png)

### Create organization

![Organization](samples/organization-page.png)

### Dashboard

![Dashboard](samples/dashboard-statistics.png)

### Products

![Products](samples/products-page.png)

### Product detail (publish + QR)

![Product detail](samples/product-detail-QR-passport.png)

## Pages

- `/onboard` — create organization
- `/login` — login
- `/dashboard` — numbers
- `/users` — admin only
- `/products` — product list
- `/products/new` — new product
- `/products/:id` — edit product
- `/passport/:publicId` — public passport

## Build

```bash
npm run build
```

## Deploy

Build the app. Put the `dist` folder on a static host. Set `VITE_API_BASE_URL` before build.
