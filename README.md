# FoodBridge – Food Waste Reduction and Food Donation Management System

FoodBridge connects food donors, verified NGOs and people in need, making it simple to donate surplus food safely, collect it quickly and track it from pickup to delivery.

## Project Structure
- `client/` — React + Vite + Tailwind CSS + React Router frontend
- `server/` — Node.js + Express REST APIs, JWT + bcrypt auth, multer uploads, auto-expire job, mock email outbox
- `prisma/` — Prisma schema (`schema.prisma`), Part E demo seed script (`seed.js`), and demo cleanup (`clearDemo.js`)
- `config/` — `siteConfig.json` holding all editable `[placeholder]` values

## Setup Steps
1. Install dependencies:
   ```bash
   npm install
   npm --prefix client install
   ```
2. Generate Prisma client, push the SQLite schema, and seed the Part E demo data:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run seed
   ```
3. Start both frontend and backend with a single command:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## Environment Variables (`.env`)
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="foodbridge-dev-secret-change-in-production"
ADMIN_ACCESS_CODE="FB-ADMIN-2026"
PORT=5000
CLIENT_URL="http://localhost:5173"
```

## Demo Login Credentials (DEMO / SAMPLE DATA ONLY)
> **Warning:** All seeded accounts and listings are fictional DEMO data from Part E. Use **Admin → Settings → Wipe Demo Data** or `node prisma/clearDemo.js` before publishing.

| Role | Email | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@foodbridge.demo` | `Admin1234` | Access Code: `FB-ADMIN-2026` |
| **Donor** | `sample.donor1@example.com` | `Demo1234` | Sample Home Kitchen – Meera R. |
| **NGO (Approved)** | `sample.ngo1@example.com` | `Demo1234` | Sample Meals Trust |
| **NGO (Pending)** | `sample.ngo4@example.com` | `Demo1234` | Sample Neighbourhood Care Group |
| **NGO (More Info)** | `sample.ngo5@example.com` | `Demo1234` | Sample Seva Circle |
| **Recipient** | `asha.k@example.com` | `Demo1234` | Asha K. |

## Switching from SQLite to PostgreSQL
1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Update `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npx prisma generate && npx prisma db push && npm run seed`.
