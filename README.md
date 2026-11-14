# Aura — Storefront

A simple, minimalist storefront to sell framed prints from the **Aura** photo & visual exhibition, with Stripe Checkout for payments.

## What's included

- Static frontend (`public/`) — product grid, cart drawer, checkout button
- Express backend (`server.js`) — serves the site + creates Stripe Checkout Sessions
- Product catalog (`products.js`) — edit this to change what you sell

## 1. Install dependencies

```bash
npm install
```

## 2. Connect your Stripe account

1. Create/log into your account at [stripe.com](https://dashboard.stripe.com).
2. Go to **Developers → API keys**.
3. Copy your **Publishable key** and **Secret key** (use the *test* keys first).
4. Duplicate `.env.example` as `.env`:

   ```bash
   cp .env.example .env
   ```

5. Paste your keys into `.env`:

   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   DOMAIN=http://localhost:4242
   PORT=4242
   ```

That's it — no Stripe code to write. The server uses your secret key to create a **Checkout Session** for whatever's in the customer's cart, and Stripe hosts the actual payment page (so you never handle card numbers).

## 3. Add your products & photos

- Put product images in `public/images/` (see the README in that folder).
- Edit `products.js` — set the `name`, `description`, `price` (USD), and `image` path for each frame.

## 4. Run it locally

```bash
npm start
```

Visit **http://localhost:4242**.

Use a [Stripe test card](https://docs.stripe.com/testing#cards) like `4242 4242 4242 4242`, any future expiry, any CVC, to test a purchase end-to-end.

## 5. Go live

1. In the Stripe Dashboard, toggle off **Test mode** and grab your **live** API keys.
2. Update `.env` with the live keys (`sk_live_...` / `pk_live_...`) and your real `DOMAIN` (e.g. `https://yourdomain.com`).
3. Deploy the app (e.g. [Render](https://render.com), [Railway](https://railway.app), [Fly.io](https://fly.io), or a VPS). Make sure `.env` values are set as environment variables on the host — **never commit `.env`**.
4. Stripe handles tax/receipts/card storage — money will land in your Stripe balance and payout to your bank account on your normal payout schedule.

## Customizing the look

- Colors, spacing, fonts → `public/styles.css` (CSS variables at the top).
- Copy/layout → `public/index.html`.
- Cart & checkout behavior → `public/main.js`.

## Project structure

```
.
├── server.js             # Express server + Stripe Checkout Session creation
├── products.js            # Your product catalog
├── .env.example           # Copy to .env and fill in Stripe keys
├── public/
│   ├── index.html         # Storefront page
│   ├── success.html        # Post-purchase page
│   ├── cancel.html         # Cancelled checkout page
│   ├── styles.css
│   ├── main.js             # Cart logic + checkout call
│   └── images/             # Product photos go here
```
