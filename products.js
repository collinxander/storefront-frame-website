/**
 * Product catalog for the Aura exhibition storefront.
 * Edit this list to add/remove/change frames.
 * `price` is in whole dollars (converted to cents for Stripe automatically).
 * `model` is a path to a .gltf file (shown first, as an interactive 3D view).
 * `images` is an array of photo paths shown after the model in the carousel.
 * All paths are relative to /public.
 */
module.exports = [
  {
    id: "split-multiplicity",
    name: "\"Aura\" — Split Multiplicity",
    description: "24\" x 36\" Canvas Print — One of one piece, signed by Collin Xander.",
    price: 275,
    model: "models/splitmulti.gltf",
    images: ["images/splitmulti2.JPG", "images/splitmulti.jpg"]
  },
  {
    id: "aura-kayla-jackson",
    name: "\"Aura\" — Kayla Jackson",
    description: "24\" x 36\" Canvas Print — One of one piece, signed by Collin Xander.",
    price: 275,
    model: "models/kaylaforaura.gltf",
    images: ["images/kaylaforaura2.JPG", "images/kaylaforaura.jpg"]
  },
  {
    id: "aura-lyne-lagat",
    name: "\"Aura\" — Lyne Lagat",
    description: "24\" x 36\" Matte Print — One of one piece, signed by Collin Xander.",
    price: 400,
    model: "models/lyneforaura.gltf",
    images: ["images/lyneforaura2.JPG", "images/lyneforaura.jpg"]
  }
];

