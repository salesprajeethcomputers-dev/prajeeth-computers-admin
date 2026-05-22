# PRAJEETH COMPUTERS Admin Dashboard

Standalone admin web application for managing the PRAJEETH COMPUTERS ecommerce backend.

## Stack

- React + Vite
- Tailwind CSS
- React Router DOM
- Firebase Authentication
- Firestore Database
- Firebase Storage
- Vercel static hosting

This is separate from the customer ecommerce website, but it uses the same Firebase project and database collections.

## Firebase Collections

- `users`
- `products`
- `orders`

Product writes use the requested admin schema:

```json
{
  "name": "",
  "brand": "",
  "category": "",
  "price": 0,
  "discountPrice": 0,
  "stock": 0,
  "description": "",
  "specifications": "",
  "featured": false,
  "imageUrl": "",
  "createdAt": "timestamp"
}
```

The dashboard also writes `quantity` and `images` for compatibility with the customer website already built in this workspace.

## Local Development

```bash
npm install
npm run dev
npm run build
```

Create `.env` from `.env.example` and add the same Firebase values used by the customer website:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

## Admin Authentication

The admin app uses Firebase email/password authentication. Only signed-in users with this Firestore document value can access protected routes:

```json
{
  "role": "admin"
}
```

Unauthorized users are redirected to `/login`.

## Routes

- `/login`
- `/dashboard`
- `/products`
- `/products/add`
- `/products/edit/:id`
- `/orders`
- `/customers`
- `/reports`
- `/settings`

## Vercel Deployment

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Add all `VITE_FIREBASE_*` variables in Vercel Project Settings

`vercel.json` contains SPA rewrites so direct refreshes on React Router pages work after deployment.
