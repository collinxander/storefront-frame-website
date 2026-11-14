require("dotenv").config();
const express = require("express");
const path = require("path");
const products = require("./products");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const app = express();
const PORT = process.env.PORT || 4242;
const DOMAIN = process.env.DOMAIN || `http://localhost:${PORT}`;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Expose product list + publishable key to the frontend
app.get("/api/products", (req, res) => {
  res.json({
    products,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

// Create a Stripe Checkout Session for the cart
app.post("/api/create-checkout-session", async (req, res) => {
  try {
    const { items } = req.body; // [{ id, quantity }]

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart is empty." });
    }

    const line_items = items.map(({ id, quantity }) => {
      const product = products.find((p) => p.id === id);
      if (!product) throw new Error(`Unknown product: ${id}`);

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            description: product.description,
            images: [`${DOMAIN}/${product.images[0]}`],
            tax_code: "txcd_99999999" // general tangible goods — covers framed/canvas art prints
          },
          unit_amount: Math.round(product.price * 100)
        },
        quantity: Math.max(1, Math.min(10, Number(quantity) || 1))
      };
    });

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items,
      automatic_tax: { enabled: true },
      shipping_address_collection: {
        allowed_countries: ["US", "CA", "GB", "AU", "DE", "FR"]
      },
      success_url: `${DOMAIN}/success.html?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${DOMAIN}/cancel.html`
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Checkout session error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Aura storefront running at ${DOMAIN}`);
});
