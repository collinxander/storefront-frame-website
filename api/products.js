const products = require("../products");

module.exports = (req, res) => {
  res.status(200).json({
    products,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
};
