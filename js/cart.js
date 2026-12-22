(function () {
  const cartApp = document.getElementById("cart-app");
  if (!cartApp) return;

  let showOrderForm = false;
  let generatedOrder = null;

  function normalizePhone(val) {
    const digits = val.replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    return digits;
  }

  function renderCart() {
    const items = getCart();
    const totalItems = getCartCount();
    const cartTotal = getCartTotal();

    const countEl = document.getElementById("cart-item-count-label");
    if (countEl) countEl.textContent = `${totalItems} Items`;

    const contentEl = document.getElementById("cart-content");
    if (!contentEl) return;

    if (items.length === 0) {
      contentEl.innerHTML = `
        <div class="alert-box">
          <p style="margin: 0 0 1rem">Your shopping cart is currently empty.</p>
          <a href="shop.html" class="btn btn-primary">Explore Collection</a>
        </div>
      `;
      return;
    }

    contentEl.innerHTML = `
      <div style="display: grid; gap: 2.5rem">
        <div style="display: grid; gap: 1rem">
          ${items
            .map(
              (item) => `
              <article class="cart-item-card">
                <img
                  src="${escapeHtml(item.colorImage || item.image || "images/hero-editorial.jpg")}"
                  alt="${escapeHtml(item.name)}"
                  width="96"
                  height="120"
                  style="width: 96px; height: 120px; object-fit: cover"
                />
                <div>
                  <a href="product.html?slug=${encodeURIComponent(item.slug)}" style="font-weight: 700; font-size: 1.05rem">
                    ${escapeHtml(item.name)}
                  </a>
                  <p style="margin: 0.25rem 0; font-size: 0.85rem; color: var(--text-concrete)">
                    SKU: ${escapeHtml(item.sku)} &middot; Size: ${escapeHtml(item.size)} &middot; Colour: ${escapeHtml(item.color)}
                  </p>
                  <p style="margin: 0.25rem 0; font-weight: 600">
                    Unit Price: ${formatPrice(item.price)}
                  </p>
                  <div style="display: flex; align-items: center; gap: 1rem; margin-top: 0.6rem; flex-wrap: wrap">
                    <div class="qty-stepper">
                      <button type="button" class="cart-qty-dec" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity of ${escapeHtml(item.name)}">&minus;</button>
                      <span>${item.quantity}</span>
                      <button type="button" class="cart-qty-inc" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity of ${escapeHtml(item.name)}">+</button>
                    </div>
                    <button
                      type="button"
                      class="cart-remove-btn"
                      data-key="${escapeHtml(item.key)}"
                      style="background: none; border: none; color: #fca5a5; text-decoration: underline; cursor: pointer; min-height: 44px"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div class="cart-item-subtotal" style="text-align: right; font-weight: 700; font-size: 1.1rem">
                  ${formatPrice(item.price * item.quantity)}
                </div>
              </article>
            `
            )
            .join("")}
        </div>

        <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; padding: 1.5rem; border: 1px solid var(--border-dark); background: var(--bg-black)">
          <div>
            <p style="margin: 0; color: var(--text-concrete); font-size: 0.85rem">ORDER REQUEST TOTAL</p>
            <p style="margin: 0.25rem 0 0; font-size: 1.75rem; font-weight: 700">${formatPrice(cartTotal)}</p>
            <p style="margin: 0.35rem 0 0; font-size: 0.8rem; color: var(--text-concrete)">
              Shipping &amp; payment options are confirmed personally on WhatsApp.
            </p>
          </div>
          ${
            !showOrderForm
              ? `<button type="button" id="proceed-order-btn" class="btn btn-primary">Proceed to Order</button>`
              : ""
          }
        </div>

        <section
          id="checkout-form-section"
          aria-labelledby="checkout-form-heading"
          style="display: ${showOrderForm ? "block" : "none"}; padding: 2rem; border: 1px solid var(--bg-ivory); background: var(--bg-black)"
        >
          <h2 id="checkout-form-heading" class="section-title" style="margin-bottom: 0.5rem">
            DELIVERY DETAILS FOR WHATSAPP ORDER
          </h2>
          <p style="color: var(--text-concrete); margin-top: 0; margin-bottom: 1.5rem">
            Fill in your delivery information below. Clicking &ldquo;ORDER NOW&rdquo; opens WhatsApp with your prefilled order request. Your order is only confirmed once you send the message and we confirm it personally.
          </p>

          <form id="whatsapp-order-form" novalidate class="form-grid">
            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-fullName">Full Name <span aria-hidden="true">*</span></label>
                <input id="order-fullName" name="fullName" type="text" autocomplete="name" required />
                <span id="err-fullName" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-phone">Mobile Number <span aria-hidden="true">*</span></label>
                <input id="order-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile number" required />
                <span id="err-phone" class="field-error"></span>
              </div>
            </div>

            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-altPhone">Alternative Mobile Number (Optional)</label>
                <input id="order-altPhone" name="altPhone" type="tel" inputmode="tel" />
                <span id="err-altPhone" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-email">Email Address <span aria-hidden="true">*</span></label>
                <input id="order-email" name="email" type="email" autocomplete="email" autocorrect="off" autocapitalize="none" spellcheck="false" required />
                <span id="err-email" class="field-error"></span>
              </div>
            </div>

            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-house">House Number / Building Name <span aria-hidden="true">*</span></label>
                <input id="order-house" name="house" type="text" autocomplete="address-line1" required />
                <span id="err-house" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-street">Street / Locality <span aria-hidden="true">*</span></label>
                <input id="order-street" name="street" type="text" autocomplete="address-line2" required />
                <span id="err-street" class="field-error"></span>
              </div>
            </div>

            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-area">Area <span aria-hidden="true">*</span></label>
                <input id="order-area" name="area" type="text" required />
                <span id="err-area" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-landmark">Landmark (Optional)</label>
                <input id="order-landmark" name="landmark" type="text" />
              </div>
            </div>

            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-city">City <span aria-hidden="true">*</span></label>
                <input id="order-city" name="city" type="text" autocomplete="address-level2" required />
                <span id="err-city" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-state">State <span aria-hidden="true">*</span></label>
                <input id="order-state" name="state" type="text" autocomplete="address-level1" required />
                <span id="err-state" class="field-error"></span>
              </div>
            </div>

            <div class="form-grid form-grid-2">
              <div class="form-field">
                <label for="order-pincode">PIN Code <span aria-hidden="true">*</span></label>
                <input id="order-pincode" name="pincode" type="text" inputmode="numeric" autocomplete="postal-code" maxlength="6" required />
                <span id="err-pincode" class="field-error"></span>
              </div>
              <div class="form-field">
                <label for="order-country">Country <span aria-hidden="true">*</span></label>
                <input id="order-country" name="country" type="text" autocomplete="country-name" value="${escapeHtml(store.country || "India")}" required />
                <span id="err-country" class="field-error"></span>
              </div>
            </div>

            <div class="form-field">
              <label for="order-notes">Additional Order Notes (Optional)</label>
              <textarea id="order-notes" name="notes" rows="3" placeholder="Delivery timing preference, sizing note, etc."></textarea>
            </div>

            <button type="submit" class="btn btn-primary">ORDER NOW</button>
          </form>

          <div id="post-order-box" class="alert-box" role="status" style="display: none; margin-top: 1.5rem">
            <p style="font-weight: 700; margin-top: 0">
              Action Required: Send your message in WhatsApp
            </p>
            <p style="color: var(--text-concrete); font-size: 0.95rem">
              Opening WhatsApp does not automatically confirm your order. Please press Send in WhatsApp so we can personally confirm stock, shipping, and payment options with you.
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem">
              <a id="try-whatsapp-again" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                Try WhatsApp Again
              </a>
              <button type="button" id="copy-order-btn" class="btn btn-secondary">
                Copy Order Details
              </button>
            </div>
          </div>
        </section>
      </div>
    `;

    // Bind cart actions
    document.querySelectorAll(".cart-qty-dec").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateCartItemQty(btn.dataset.key, -1);
        renderCart();
      });
    });

    document.querySelectorAll(".cart-qty-inc").forEach((btn) => {
      btn.addEventListener("click", () => {
        updateCartItemQty(btn.dataset.key, 1);
        renderCart();
      });
    });

    document.querySelectorAll(".cart-remove-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        removeCartItem(btn.dataset.key);
        renderCart();
      });
    });

    document.getElementById("proceed-order-btn")?.addEventListener("click", () => {
      showOrderForm = true;
      renderCart();
      document.getElementById("checkout-form-section")?.scrollIntoView({ behavior: "smooth" });
    });

    const formEl = document.getElementById("whatsapp-order-form");
    formEl?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = (id) => document.getElementById(`order-${id}`)?.value.trim() || "";
      const setErr = (id, msg) => {
        const input = document.getElementById(`order-${id}`);
        const errSpan = document.getElementById(`err-${id}`);
        if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
        if (errSpan) errSpan.textContent = msg || "";
      };

      const fields = [
        "fullName",
        "phone",
        "altPhone",
        "email",
        "house",
        "street",
        "area",
        "city",
        "state",
        "pincode",
        "country",
      ];
      fields.forEach((f) => setErr(f, ""));

      const errors = {};
      if (!val("fullName")) errors.fullName = "Full name is required.";
      const cleanPhone = normalizePhone(val("phone"));
      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        errors.phone = "Enter a valid 10-digit Indian mobile number.";
      }
      if (val("altPhone")) {
        const cleanAlt = normalizePhone(val("altPhone"));
        if (!/^[6-9]\d{9}$/.test(cleanAlt)) {
          errors.altPhone = "Enter a valid 10-digit alternative mobile number.";
        }
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email"))) {
        errors.email = "Enter a valid email address.";
      }
      if (!val("house")) errors.house = "House number or building name is required.";
      if (!val("street")) errors.street = "Street or locality is required.";
      if (!val("area")) errors.area = "Area is required.";
      if (!val("city")) errors.city = "City is required.";
      if (!val("state")) errors.state = "State is required.";
      if (!/^\d{6}$/.test(val("pincode"))) {
        errors.pincode = "Enter a valid 6-digit PIN code.";
      }
      if (!val("country")) errors.country = "Country is required.";

      Object.entries(errors).forEach(([k, msg]) => setErr(k, msg));
      const firstKey = Object.keys(errors)[0];
      if (firstKey) {
        document.getElementById(`order-${firstKey}`)?.focus();
        return;
      }

      const currentItems = getCart();
      const total = getCartTotal();
      const productLines = currentItems
        .map(
          (item, index) => `${index + 1}. ${item.name}
SKU: ${item.sku}
Size: ${item.size}
Colour: ${item.color}
Quantity: ${item.quantity}
Unit Price: ${store.currencySymbol}${item.price}
Subtotal: ${store.currencySymbol}${item.price * item.quantity}`
        )
        .join("\n\n");

      const addressLines = [
        `${val("house")}, ${val("street")}`,
        val("area"),
        val("landmark") ? `Landmark: ${val("landmark")}` : null,
        `${val("city")}, ${val("state")} - ${val("pincode")}`,
        val("country"),
      ]
        .filter(Boolean)
        .join("\n");

      const message = `NEW ORDER REQUEST - ${store.name}

Customer: ${val("fullName")}
Phone: ${cleanPhone}${val("altPhone") ? `\nAlt Phone: ${normalizePhone(val("altPhone"))}` : ""}
Email: ${val("email")}

Delivery Address:
${addressLines}

PRODUCTS:
${productLines}

TOTAL: ${store.currencySymbol}${total}
Notes: ${val("notes") || "None"}

(Sent from ${store.name} website — awaiting personal confirmation)`;

      const whatsappURL = `https://wa.me/${store.whatsappNumber}?text=${encodeURIComponent(message)}`;
      generatedOrder = { message, whatsappURL };

      const postBox = document.getElementById("post-order-box");
      const tryAgainLink = document.getElementById("try-whatsapp-again");
      if (tryAgainLink) tryAgainLink.setAttribute("href", whatsappURL);
      if (postBox) postBox.style.display = "block";

      window.open(whatsappURL, "_blank", "noopener,noreferrer");
    });

    document.getElementById("copy-order-btn")?.addEventListener("click", async () => {
      if (!generatedOrder) return;
      const btn = document.getElementById("copy-order-btn");
      try {
        await navigator.clipboard.writeText(generatedOrder.message);
        if (btn) btn.textContent = "Copied Order Details ✓";
      } catch {
        // Clipboard permission unavailable
      }
    });
  }

  document.addEventListener("DOMContentLoaded", renderCart);
})();
