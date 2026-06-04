# Restaurant Table Reservation System

Full-stack restaurant table reservation app built with **React (Vite)**, **Tailwind CSS**, **Supabase**, and deployable on **Vercel**.

## Features

### Customer
- Home page with restaurant information
- View all tables and capacity
- Book a table (date, time, guests, customer details)
- Real-time availability for the selected slot
- Booking confirmation page
- Look up reservations by email and cancel them

### Admin
- Secure login via Supabase Auth
- Dashboard with all reservations
- Search by date or customer name
- Update status: Pending, Confirmed, Cancelled
- Delete reservations

## Tech stack

| Layer      | Technology        |
|------------|-------------------|
| Frontend   | React 19, Vite, Tailwind CSS v4, React Router |
| Database   | Supabase (PostgreSQL) |
| Auth       | Supabase Auth (admin) |
| Deployment | Vercel            |

## Project structure

```
├── src/
│   ├── components/     # UI components
│   ├── context/        # Auth provider
│   ├── lib/            # Supabase client & API helpers
│   └── pages/          # Customer & admin pages
├── supabase/
│   ├── schema.sql      # Tables, RLS, RPC functions
│   └── seed.sql        # Sample tables
├── .env.example
└── vercel.json         # SPA routing
```

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Restaurant-Reservation-System-Guide
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. Open **SQL Editor** and run the full contents of `supabase/schema.sql`.
3. Run `supabase/seed.sql` to insert sample tables.

### 3. Create an admin user

1. In Supabase: **Authentication → Users → Add user**.
2. Choose **Email** and set a password (e.g. `admin@restaurant.com`).
3. Use these credentials on `/admin`.

### 4. Environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Fill in values from **Project Settings → API**:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Database schema

### `restaurant_tables`
| Column        | Type    |
|---------------|---------|
| id            | uuid    |
| table_number  | integer |
| capacity      | integer |
| status        | text (`available`, `occupied`, `maintenance`) |

### `reservations`
| Column            | Type    |
|-------------------|---------|
| id                | uuid    |
| customer_name     | text    |
| email             | text    |
| phone             | text    |
| reservation_date  | date    |
| reservation_time  | time    |
| guests            | integer |
| table_id          | uuid (FK) |
| status            | text (`Pending`, `Confirmed`, `Cancelled`) |
| created_at        | timestamptz |

Row Level Security limits direct public reads on reservations. Customers use RPC functions (`get_reservations_by_email`, `cancel_reservation_by_email`, `create_reservation`, etc.).

## Deploy to Vercel

1. Push this repo to **GitHub**.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Framework preset: **Vite**.
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy.

`vercel.json` rewrites all routes to `index.html` for client-side routing.

### CLI (optional)

```bash
npm i -g vercel
vercel
```

Follow prompts and add the same env vars in the Vercel dashboard.

## Scripts

| Command        | Description          |
|----------------|----------------------|
| `npm run dev`  | Start dev server     |
| `npm run build`| Production build     |
| `npm run preview` | Preview production build |

## Live demo

**Production URL:** [https://restaurant-reservation-system-guide.vercel.app](https://restaurant-reservation-system-guide.vercel.app)

**GitHub:** [https://github.com/kumarswamy5311-ctrl/Restaurant-Reservation-System-Guide](https://github.com/kumarswamy5311-ctrl/Restaurant-Reservation-System-Guide)

> Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the [Vercel project settings](https://vercel.com/aiml-team/restaurant-reservation-system-guide/settings/environment-variables), then redeploy for bookings to work.

## License

MIT
