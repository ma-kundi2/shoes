This is a minimal shoes e‑commerce starter (Node/Express backend + React frontend) using Stripe Checkout.

Quick start (dev)
1. Clone or copy the repo into a folder.
2. Create two terminals: one for server, one for client.

Server:
cd server
cp .env.example .env
# set STRIPE_SECRET_KEY and CLIENT_URL in .env
npm install
npm start

Client:
cd client
npm install
npm start

Open http://localhost:3000

Notes:
- Use Stripe test keys for development.
- Replace the in-memory products in server/products.json with a database for production.
- Add webhooks to the server to handle fulfilled payments and order creation.
