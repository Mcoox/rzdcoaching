# RZD Coaching ERP

Enterprise Resource Planning system for [RZD Coaching](https://www.rzdcoaching.co.za) — specialists in individual business coaching and team training based in South Africa.

Founded in 2015 by Zoh P Mashabane, RZD Coaching equips aspiring business leaders with the skills needed to elevate the South African economy.

## Features

- **Dashboard** — Overview of revenue, leads, sales, and inventory alerts
- **Leads** — CRM pipeline to track potential clients from inquiry to conversion
- **Customers** — Manage individual and corporate client relationships
- **Sales** — Track coaching programmes, training sessions, and learnerships
- **Billing** — Invoicing with 15% VAT, payment tracking, and revenue reports
- **Inventory** — Manage training materials, workbooks, and course products
- **Bookings** — Schedule coaching sessions, workshops, and client consultations

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Prisma** + **SQLite**
- **Tailwind CSS**

## Getting Started

```bash
# Install dependencies
npm install

# Set up database
npx prisma migrate dev
npx prisma db seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the ERP dashboard.

## Live Demo

The app can be shared publicly using Cloudflare Tunnel:

```bash
npm run build
npm start
npm run share
```

This exposes the running app at a public `*.trycloudflare.com` URL.

## Modules

- **Phone:** 061 518 7784
- **Email:** admin@rzdcoaching.co.za
- **Website:** [www.rzdcoaching.co.za](https://www.rzdcoaching.co.za)
