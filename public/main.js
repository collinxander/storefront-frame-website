// --- State ---
let PRODUCTS = [];

// Array of product ids (each is 1/1, so quantity is always 1).
// Defensive parsing in case older versions of this site stored the cart
// as an object ({ id: qty }) instead of an array — reset if so.
let cart = [];
try {
  const stored = JSON.parse(localStorage.getItem("aura_cart") || "[]");
  cart = Array.isArray(stored) ? stored : [];
} catch {
  cart = [];
}

const grid = document.getElementById("product-grid");

const productDetail = document.getElementById("product-detail");
const detailClose = document.getElementById("detail-close");
const detailCarouselWrap = document.getElementById("detail-carousel-wrap");
const detailName = document.getElementById("detail-name");
const detailDesc = document.getElementById("detail-desc");
const detailPrice = document.getElementById("detail-price");
const detailBuyBtn = document.getElementById("detail-buy-btn");
const detailAddBtn = document.getElementById("detail-add-btn");

const cartToggle = document.getElementById("cart-toggle");
const cartCountEl = document.getElementById("cart-count");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const cartClose = document.getElementById("cart-close");
const cartItemsEl = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const cartEmptyMsg = document.getElementById("cart-empty-msg");
const checkoutBtn = document.getElementById("checkout-btn");

document.getElementById("year").textContent = new Date().getFullYear();

// --- Theme toggle (light/dark mode) ---
const themeToggle = document.getElementById("theme-toggle");
themeToggle.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "light";
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("aura_theme", next);
});

// --- Fetch products ---
fetch("/api/products")
  .then((res) => res.json())
  .then((data) => {
    PRODUCTS = data.products;
    try {
      renderProducts();
      renderCart();
    } catch (renderErr) {
      console.error("Render error:", renderErr);
      grid.innerHTML = `<p>Something went wrong displaying the products. Please refresh.</p>`;
    }
  })
  .catch((err) => {
    grid.innerHTML = `<p>Could not load products. Please refresh.</p>`;
    console.error(err);
  });

function buildCarouselSlides(p) {
  const slides = [];

  // Slide 0: interactive 3D model (shown first)
  if (p.model) {
    slides.push(`
      <div class="carousel-slide">
        <model-viewer
          src="${p.model}"
          camera-controls
          shadow-intensity="1"
          exposure="1"
          interaction-prompt="none"
          style="width:100%; height:100%; background:#f2f2f2;">
        </model-viewer>
      </div>
    `);
  }

  // Remaining slides: product photos
  (p.images || []).forEach((src) => {
    slides.push(`
      <div class="carousel-slide">
        <div class="product-image" style="background-image: url('${src}')"></div>
      </div>
    `);
  });

  return slides;
}

function buildCarouselHtml(p) {
  const slides = buildCarouselSlides(p);
  const dots = slides
    .map((_, i) => `<button class="carousel-dot${i === 0 ? " active" : ""}" data-index="${i}"></button>`)
    .join("");

  return `
    <div class="carousel" data-id="${p.id}" data-index="0">
      <div class="carousel-track">
        ${slides.join("")}
      </div>
      ${slides.length > 1 ? `
        <button class="carousel-arrow prev" aria-label="Previous">&#8249;</button>
        <button class="carousel-arrow next" aria-label="Next">&#8250;</button>
        <div class="carousel-dots">${dots}</div>
      ` : ""}
    </div>
  `;
}

function renderProducts() {
  grid.innerHTML = PRODUCTS.map((p) => `
    <div class="product-card" data-id="${p.id}">
      ${buildCarouselHtml(p)}
      <h3 class="product-name">${p.name}</h3>
      <p class="product-desc">${p.description}</p>
      <p class="product-price">$${p.price}</p>
      <div class="product-actions">
        <button class="view-btn" data-id="${p.id}">View Piece</button>
        <button class="add-cart-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll(".view-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openDetail(btn.dataset.id);
    });
  });

  grid.querySelectorAll(".add-cart-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      addToCart(btn.dataset.id);
    });
  });

  // Clicking the carousel image itself also opens the detail view
  grid.querySelectorAll(".product-card").forEach((card) => {
    card.querySelector(".carousel")?.addEventListener("click", () => {
      openDetail(card.dataset.id);
    });
  });

  initCarousels(grid);
  updateCartButtonStates();
}

function initCarousels(scope) {
  scope.querySelectorAll(".carousel").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const slides = carousel.querySelectorAll(".carousel-slide");
    const dots = carousel.querySelectorAll(".carousel-dot");
    const prevBtn = carousel.querySelector(".carousel-arrow.prev");
    const nextBtn = carousel.querySelector(".carousel-arrow.next");

    function goTo(index) {
      const max = slides.length - 1;
      const clamped = Math.max(0, Math.min(max, index));
      carousel.dataset.index = clamped;
      track.style.transform = `translateX(-${clamped * 100}%)`;
      dots.forEach((dot, i) => dot.classList.toggle("active", i === clamped));
    }

    prevBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      goTo(Number(carousel.dataset.index) - 1);
    });
    nextBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      goTo(Number(carousel.dataset.index) + 1);
    });
    dots.forEach((dot) => {
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        goTo(Number(dot.dataset.index));
      });
    });
  });
}

// --- Product detail view (full-screen, single item) ---
let currentDetailId = null;

function openDetail(id) {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;

  currentDetailId = id;
  detailCarouselWrap.innerHTML = buildCarouselHtml(product);
  detailName.textContent = product.name;
  detailDesc.textContent = product.description;
  detailPrice.textContent = `$${product.price}`;
  detailBuyBtn.disabled = false;
  detailBuyBtn.textContent = "Buy Now";

  initCarousels(detailCarouselWrap);
  updateCartButtonStates();

  productDetail.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeDetail() {
  productDetail.classList.remove("open");
  document.body.style.overflow = "";
  currentDetailId = null;
}

detailClose.addEventListener("click", closeDetail);
productDetail.addEventListener("click", (e) => {
  if (e.target === productDetail) closeDetail();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && productDetail.classList.contains("open")) closeDetail();
});

detailAddBtn.addEventListener("click", () => {
  if (!currentDetailId) return;
  addToCart(currentDetailId);
});

detailBuyBtn.addEventListener("click", async () => {
  if (!currentDetailId) return;
  detailBuyBtn.disabled = true;
  detailBuyBtn.textContent = "Redirecting…";

  try {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ id: currentDetailId, quantity: 1 }] })
    });
    const data = await res.json();

    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error(data.error || "Something went wrong");
    }
  } catch (err) {
    alert("Checkout failed: " + err.message);
    detailBuyBtn.disabled = false;
    detailBuyBtn.textContent = "Buy Now";
  }
});

// --- Cart (multiple distinct 1/1 pieces, quantity always 1 per item) ---
function saveCart() {
  localStorage.setItem("aura_cart", JSON.stringify(cart));
}

function addToCart(id) {
  if (cart.includes(id)) {
    openCart();
    return;
  }
  cart.push(id);
  saveCart();
  renderCart();
  updateCartButtonStates();
  openCart();
}

function removeFromCart(id) {
  cart = cart.filter((itemId) => itemId !== id);
  saveCart();
  renderCart();
  updateCartButtonStates();
}

function updateCartButtonStates() {
  // Disable "Add to Cart" buttons for pieces already in the cart (since each is one-of-one)
  document.querySelectorAll(".add-cart-btn[data-id]").forEach((btn) => {
    const inCart = cart.includes(btn.dataset.id);
    btn.disabled = inCart;
    btn.textContent = inCart ? "In Cart" : "Add to Cart";
  });

  if (detailAddBtn && currentDetailId) {
    const inCart = cart.includes(currentDetailId);
    detailAddBtn.disabled = inCart;
    detailAddBtn.textContent = inCart ? "In Cart" : "Add to Cart";
  }
}

function renderCart() {
  cartCountEl.textContent = cart.length;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = "";
    cartTotalEl.textContent = "$0";
    checkoutBtn.disabled = true;
    cartEmptyMsg.style.display = "block";
    return;
  }

  cartEmptyMsg.style.display = "none";
  checkoutBtn.disabled = false;

  let total = 0;
  cartItemsEl.innerHTML = cart
    .map((id) => {
      const product = PRODUCTS.find((p) => p.id === id);
      if (!product) return "";
      total += product.price;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div>${product.name}</div>
            <div>$${product.price}</div>
          </div>
          <button class="remove-btn" data-id="${id}">Remove</button>
        </div>
      `;
    })
    .join("");

  cartTotalEl.textContent = `$${total}`;

  cartItemsEl.querySelectorAll(".remove-btn").forEach((btn) => {
    btn.addEventListener("click", () => removeFromCart(btn.dataset.id));
  });
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

checkoutBtn.addEventListener("click", async () => {
  if (cart.length === 0) return;
  checkoutBtn.disabled = true;
  checkoutBtn.textContent = "Redirecting…";

  const items = cart.map((id) => ({ id, quantity: 1 }));

  try {
    const res = await fetch("/api/create-checkout-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items })
    });
    const data = await res.json();

    if (data.url) {
      window.location.href = data.url;
    } else {
      throw new Error(data.error || "Something went wrong");
    }
  } catch (err) {
    alert("Checkout failed: " + err.message);
    checkoutBtn.disabled = false;
    checkoutBtn.textContent = "Checkout";
  }
});
