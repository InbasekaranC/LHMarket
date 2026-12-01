# Tamil Nadu Farm Market

Full-stack marketplace connecting Tamil Nadu farmers directly with households using React.js, Tailwind CSS, Node.js, Express, and SQLite (`better-sqlite3`).

## Project Files

- `server.js` — Express API server on port `3000`, SQLite (`farm_market.db`) setup & seed data, hourly `node-cron` expiry/sold-out archiver, and Vite/static frontend serving.
- `src/api.js` — Frontend API client (`fetch` wrapper for all `/api/*` endpoints).
- `src/App.jsx` — React.js frontend with marketplace search & filters, rate comparison, cart & checkout, farmer registration, and farmer expiry dashboard.

## Environment Variables

Copy `.env.example` to `.env` and set your admin key for protected farmer/admin actions (`PATCH`, `DELETE`, and `/api/admin/*` routes):

```bash
ADMIN_KEY="your-secret-admin-key"
```

> If `ADMIN_KEY` is not set in `.env`, you can claim an initial admin key from the Farmer Dashboard UI on first run.

## Running the App

### 1. Install dependencies

```bash
npm install
```

### 2. Start the backend & frontend together on port 3000

```bash
npm run dev
```

Or run the backend API server and Vite frontend separately in two terminals:

**Terminal 1 — Backend API (`http://localhost:3000`):**
```bash
node server.js
```

**Terminal 2 — Frontend Vite dev server (`http://localhost:5173`):**
```bash
npx vite --port=5173
```

### 3. Production build & start

```bash
npm run build
npm start
```

## Key API Endpoints

- `GET /api/products?category=&district=&search=` — Active, non-expired products
- `GET /api/products/:id` — Single product + farmer details
- `GET /api/farmers` & `GET /api/farmers/:id` — Farmer list and farmer dashboard products (includes `warning` flag for items expiring within 24 hours)
- `POST /api/farmers` — Register a farmer and products transactionally
- `POST /api/orders` — Place an order transactionally (checks & decrements stock, returns `TNF-XXXXXX`)
- `PATCH /api/products/:id` *(Admin Key)* — Update `price`, `quantity`, or `expires_at`
- `DELETE /api/products/:id` *(Admin Key)* — Delete a product
- `GET /api/admin/expiring` *(Admin Key)* — List products expiring within 48 hours
- `POST /api/admin/run-cleanup` *(Admin Key)* — Trigger expiry/sold-out archival immediately
