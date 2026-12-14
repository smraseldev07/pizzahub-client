# PizzaHub Client — Pizza Ordering & Delivery Platform (Frontend)

This is the Next.js frontend for **PizzaHub**. It talks to the separate
Express + Better Auth backend in `../pizzahub-server` — there are **no
Next.js API routes** in this app.

👉 **Full setup, features, and package list: [`../README.md`](../README.md)**
👉 **Deep technical docs: [`../PROJECT_CONTEXT.md`](../PROJECT_CONTEXT.md)**

## Quick start

```bash
npm install
cp .env.example .env   # NEXT_PUBLIC_API_URL + publishable key only, no secrets
npm run dev            # http://localhost:3000 (backend must run on :8000 first)
```

## Routes

- `/` — hero, categories, featured approved pizzas
- `/browse` — Browse Pizzas (search, category, price range, sort, pagination)
- `/products/[id]` — pizza detail + order (vendors are blocked with a toast)
- `/login`, `/signup` — email/password (+ optional Google), role choice, optional profile photo
- `/payment-success`, `/payment-cancel` — Stripe Premium result pages
- `/dashboard`, `/dashboard/[section]` — role-based dashboard shell
  (customer / vendor / admin navigation)

## Scripts

```bash
npm run dev     # Turbopack dev server
npm run build   # production build + TypeScript check
npm run start   # serve production build
npm run lint    # ESLint
```
