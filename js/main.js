const CART_STORAGE_KEY = "vylkclo_cart_v1";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function calculateDiscountPercentage(originalPrice, discountedPrice) {
  if (!originalPrice || originalPrice <= 0 || discountedPrice >= originalPrice) {
    return 0;
  }
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
}

function formatPrice(amount) {
  const numeric = Number(amount) || 0;
  return `${store.currencySymbol}${numeric.toLocaleString("en-IN")}`;
}

function getCart() {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
  updateCartBadge();
}


function addToCart(product, { size, color, quantity = 1 }) {
  if (!product || !size || !color) return;

  const qty = Math.max(1, Number(quantity) || 1);
  const key = `${product.id}__${size}__${color}`;
  const items = getCart();
  const existing = items.find((item) => item.key === key);

  // Get the image belonging to the selected colour
  const colorImage =
    product.colorImages?.[color]?.[0] ||
    product.images?.[0] ||
    "images/hero-editorial.jpg";

  if (existing) {
    existing.quantity += qty;
    existing.image = colorImage;
  } else {
    items.push({
      key,
      id: product.id,
      slug: product.slug,
      sku: product.sku,
      name: product.name,
      price: product.discountedPrice,
      originalPrice: product.originalPrice,
      image: colorImage,
      colorImage,
      size,
      color,
      quantity: qty,
    });
  }

  saveCart(items);
}


function updateCartItemQty(key, delta) {
  const items = getCart()
    .map((item) =>
      item.key === key ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);
  saveCart(items);
  return items;
}

function removeCartItem(key) {
  const items = getCart().filter((item) => item.key !== key);
  saveCart(items);
  return items;
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal() {
  return getCart().reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartBadge() {
  const count = getCartCount();
  const badge = document.getElementById("header-cart-badge");
  const link = document.getElementById("header-cart-link");
  const mobileLink = document.getElementById("mobile-cart-link");
  if (badge) badge.textContent = String(count);
  if (link) link.setAttribute("aria-label", `Shopping cart with ${count} items`);
  if (mobileLink) mobileLink.textContent = `Cart (${count})`;
}

function renderProductCardHTML(product) {
  const discount = calculateDiscountPercentage(
    product.originalPrice,
    product.discountedPrice
  );
  const primaryImage = product.images?.[0] || "images/hero-editorial.jpg";
  const primaryAlt = product.imageAlts?.[0] || `${product.name} — ${store.name}`;
  const productUrl = `product.html?slug=${encodeURIComponent(product.slug)}`;

  return `
    <article class="product-card">
      <a href="${productUrl}" class="product-card-media">
        <img
          src="${escapeHtml(primaryImage)}"
          alt="${escapeHtml(primaryAlt)}"
          width="900"
          height="1125"
          loading="lazy"
        />
        ${discount > 0 ? `<span class="discount-badge">${discount}% OFF</span>` : ""}
        ${!product.inStock ? `<span class="stock-badge">Out of Stock</span>` : ""}
      </a>
      <div class="product-card-body">
        <span class="product-card-cat">${escapeHtml(product.category)}</span>
        <h3 class="product-card-title">
          <a href="${productUrl}">${escapeHtml(product.name)}</a>
        </h3>
        <div class="price-row">
          <span class="price-current">${formatPrice(product.discountedPrice)}</span>
          ${
            discount > 0
              ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>`
              : ""
          }
        </div>
      </div>
    </article>
  `;
}

function setupDialogBackdropFallback(dialog) {
  if (
    !dialog ||
    typeof HTMLDialogElement === "undefined" ||
    "closedBy" in HTMLDialogElement.prototype
  ) {
    return;
  }
  let pressedOutside = false;
  const isOutside = (e) => {
    const r = dialog.getBoundingClientRect();
    return (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    );
  };
  dialog.addEventListener("pointerdown", (e) => {
    pressedOutside = isOutside(e);
  });
  dialog.addEventListener("pointerup", (e) => {
    if (pressedOutside && isOutside(e)) dialog.close();
  });
}

function renderGlobalLayout() {
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const count = getCartCount();

  // Announcement Bar
  const announcementEl = document.getElementById("site-announcement");
  if (announcementEl) {
    announcementEl.textContent = store.announcement;
  }

  // Header
  const headerEl = document.getElementById("site-header");
  if (headerEl) {
    const navPage = (href) => (currentPath === href ? 'aria-current="page"' : "");
    headerEl.innerHTML = `
      <div class="container header-inner">
        <a href="index.html" class="brand-logo-link" aria-label="${escapeHtml(store.name)} Home">
          <img
            src="${escapeHtml(store.logoPath)}"
            alt="${escapeHtml(store.name)}"
            class="brand-logo-img"
            width="140"
            height="36"
            onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';"
          />
          <span class="brand-wordmark" style="display:none;">${escapeHtml(store.name)}</span>
        </a>

        <nav class="primary-nav" aria-label="Primary">
          <a href="index.html" ${navPage("index.html")}>Home</a>
          <a href="shop.html" ${navPage("shop.html")}>Shop</a>
          <div class="nav-dropdown">
            <a href="shop.html" aria-haspopup="true">Collections</a>
            <ul class="nav-dropdown-menu">
              ${categories
                .map(
                  (cat) =>
                    `<li><a href="${escapeHtml(cat.page)}">${escapeHtml(cat.name)}</a></li>`
                )
                .join("")}
            </ul>
          </div>
          <a href="about.html" ${navPage("about.html")}>About</a>
        </nav>

        <div class="header-actions">
          <button
            type="button"
            id="open-search-btn"
            class="icon-btn"
            aria-label="Search products"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <span class="visually-hidden">Search</span>
          </button>

          <a
            href="cart.html"
            id="header-cart-link"
            class="icon-btn"
            aria-label="Shopping cart with ${count} items"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>
            <span id="header-cart-badge" class="cart-badge" aria-hidden="true">${count}</span>
          </a>

          <button
            type="button"
            id="open-mobile-menu-btn"
            class="icon-btn mobile-menu-btn"
            aria-label="Open navigation menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>

      <dialog id="search-dialog" class="vylk-dialog" closedby="any" aria-labelledby="search-dialog-title">
        <div class="dialog-header">
          <h1 id="search-dialog-title" class="dialog-title">Search ${escapeHtml(store.name)}</h1>
          <button type="button" id="close-search-btn" class="icon-btn" aria-label="Close search">✕</button>
        </div>
        <search>
          <form id="header-search-form" class="form-grid">
            <div class="form-field">
              <label for="site-search-input">Search streetwear</label>
              <input
                id="site-search-input"
                type="search"
                placeholder="Oversized tee, hoodie, SKU..."
                autocomplete="off"
                autocorrect="off"
                autocapitalize="none"
                spellcheck="false"
                autofocus
              />
            </div>
            <button type="submit" class="btn btn-primary">Search Collection</button>
          </form>
        </search>
      </dialog>

      <dialog id="mobile-nav-dialog" class="vylk-dialog drawer-dialog" closedby="any" aria-labelledby="mobile-nav-title">
        <div class="dialog-header">
          <h1 id="mobile-nav-title" class="dialog-title">Menu</h1>
          <button type="button" id="close-mobile-menu-btn" class="icon-btn" aria-label="Close menu">✕</button>
        </div>
        <nav aria-label="Mobile">
          <ul class="mobile-nav-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="shop.html">Shop All</a></li>
            ${categories
              .map(
                (cat) => `<li><a href="${escapeHtml(cat.page)}">${escapeHtml(cat.name)}</a></li>`
              )
              .join("")}
            <li><a href="about.html">About Us</a></li>
            <li><a href="contact.html">Contact Us</a></li>
            <li><a href="cart.html" id="mobile-cart-link">Cart (${count})</a></li>
          </ul>
        </nav>
      </dialog>
    `;

    const searchDialog = document.getElementById("search-dialog");
    const mobileDialog = document.getElementById("mobile-nav-dialog");
    setupDialogBackdropFallback(searchDialog);
    setupDialogBackdropFallback(mobileDialog);

    document.getElementById("open-search-btn")?.addEventListener("click", () => {
      searchDialog?.showModal();
    });
    document.getElementById("close-search-btn")?.addEventListener("click", () => {
      searchDialog?.close();
    });
    document.getElementById("open-mobile-menu-btn")?.addEventListener("click", () => {
      mobileDialog?.showModal();
    });
    document.getElementById("close-mobile-menu-btn")?.addEventListener("click", () => {
      mobileDialog?.close();
    });

    document.getElementById("header-search-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = document.getElementById("site-search-input")?.value.trim() || "";
      searchDialog?.close();
      window.location.href = q ? `shop.html?q=${encodeURIComponent(q)}` : "shop.html";
    });
  }

  // Footer
  const footerEl = document.getElementById("site-footer");
  if (footerEl) {
    footerEl.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <p class="brand-wordmark" style="margin: 0 0 0.75rem">${escapeHtml(store.name)}</p>
            <p style="color: var(--text-concrete); max-width: 34ch; margin: 0">
              Own your own style. Streetwear without rules. Built in ${escapeHtml(store.country)} with personal WhatsApp order confirmation.
            </p>
          </div>

          <div>
            <h2 class="footer-heading">Shop</h2>
            <ul class="footer-links">
              <li><a href="shop.html">Shop All</a></li>
              ${categories
                .map(
                  (cat) => `<li><a href="${escapeHtml(cat.page)}">${escapeHtml(cat.name)}</a></li>`
                )
                .join("")}
              <li><a href="cart.html">Shopping Cart</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-heading">Information</h2>
            <ul class="footer-links">
              <li><a href="about.html">About Us</a></li>
              <li><a href="contact.html">Contact Us</a></li>
              <li><a href="faq.html">FAQ</a></li>
              <li><a href="shipping.html">Shipping Policy</a></li>
              <li><a href="returns.html">Return &amp; Refund Policy</a></li>
              <li><a href="privacy.html">Privacy Policy</a></li>
              <li><a href="terms.html">Terms &amp; Conditions</a></li>
            </ul>
          </div>

          <div>
            <h2 class="footer-heading">Contact</h2>
            <ul class="footer-links">
              <li><a href="tel:${escapeHtml(store.phone)}">Phone: ${escapeHtml(store.phone)}</a></li>
              <li><a href="mailto:${escapeHtml(store.email)}">Email: ${escapeHtml(store.email)}</a></li>
              <li>
                <a href="https://wa.me/${escapeHtml(store.whatsappNumber)}" target="_blank" rel="noopener noreferrer">
                  WhatsApp Support
                </a>
              </li>
              ${
                store.instagram
                  ? `<li><a href="${escapeHtml(store.instagram)}" target="_blank" rel="noopener noreferrer">Instagram</a></li>`
                  : ""
              }
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <span>&copy; ${new Date().getFullYear()} ${escapeHtml(store.name)}. All rights reserved.</span>
          <span>Currency: ${escapeHtml(store.currency)} (${escapeHtml(store.currencySymbol)}) &middot; ${escapeHtml(store.country)}</span>
        </div>
      </div>
    `;
  }

  // Hydrate dynamic store tokens on static pages (Contact, Policies, FAQ, About, Home)
  document.querySelectorAll("[data-store-name]").forEach((el) => {
    el.textContent = store.name;
  });
  document.querySelectorAll("[data-store-country]").forEach((el) => {
    el.textContent = store.country;
  });
  document.querySelectorAll("[data-store-phone]").forEach((el) => {
    el.textContent = store.phone;
    if (el.tagName === "A") el.setAttribute("href", `tel:${store.phone}`);
  });
  document.querySelectorAll("[data-store-email]").forEach((el) => {
    el.textContent = store.email;
    if (el.tagName === "A") el.setAttribute("href", `mailto:${store.email}`);
  });
  document.querySelectorAll("[data-store-whatsapp]").forEach((el) => {
    if (el.tagName === "A") {
      el.setAttribute("href", `https://wa.me/${store.whatsappNumber}`);
    }
  });

  // Homepage Featured Products
  const featuredGrid = document.getElementById("featured-products-grid");
  if (featuredGrid) {
    const featured = products.filter((p) => p.featured);
    featuredGrid.innerHTML = featured.map(renderProductCardHTML).join("");
  }

  // Homepage Instagram / WhatsApp CTA
  const igWrap = document.getElementById("instagram-cta-wrap");
  if (igWrap) {
    if (store.instagram) {
      igWrap.innerHTML = `
        <a href="${escapeHtml(store.instagram)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">INSTAGRAM</a>
        <a href="contact.html" class="btn btn-secondary">CONTACT US</a>
      `;
    } else {
      igWrap.innerHTML = `
        <a href="https://wa.me/${escapeHtml(store.whatsappNumber)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">MESSAGE ON WHATSAPP</a>
        <a href="contact.html" class="btn btn-secondary">CONTACT US</a>
      `;
    }
  }
}

document.addEventListener("DOMContentLoaded", renderGlobalLayout);
