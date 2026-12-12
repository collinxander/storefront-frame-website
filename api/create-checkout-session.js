const products = require("../products");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Use the DOMAIN env var if set, otherwise derive from the incoming request
    const proto = req.headers["x-forwarded-proto"] || "https";
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const DOMAIN = (process.env.DOMAIN || `${proto}://${host}`).replace(/\/$/, "");

    const { items } = req.body || {};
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
            tax_code: "txcd_99999999"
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

    res.status(200).json({ url: session.url });
  } catch (err) {
    console.error("Checkout session error:", err.message);
    res.status(500).json({ error: err.message });
  }
};
