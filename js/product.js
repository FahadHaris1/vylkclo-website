(function () {
  const container = document.getElementById("product-detail-app");
  if (!container) return;

  function initProductPage() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug");
    const product = products.find((p) => p.slug === slug);

    if (!product) {
      document.title = `Product Not Found | ${store.name}`;
      container.innerHTML = `
        <div class="container section">
          <h1 class="section-title">Product Not Found</h1>
          <p style="color: var(--text-concrete)">
            The streetwear item you requested is unavailable or has been moved.
          </p>
          <a href="shop.html" class="btn btn-primary">Back to Shop</a>
        </div>
      `;
      return;
    }

    // Update SEO metadata for this product
    const seoTitle = product.seoTitle || `${product.name} | ${store.name}`;
    const seoDesc = product.seoDescription || product.description;
    document.title = seoTitle;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", seoDesc);

    const baseUrl = store.siteUrl.replace(/\/+$/, "");
    const canonicalUrl = `${baseUrl}/product.html?slug=${encodeURIComponent(product.slug)}`;
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", canonicalUrl);

    // Inject Product & BreadcrumbList JSON-LD
    const catObj = categories.find((c) => c.name === product.category);
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/index.html` },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${baseUrl}/shop.html` },
        ...(catObj
          ? [{ "@type": "ListItem", position: 3, name: catObj.name, item: `${baseUrl}/${catObj.page}` }]
          : []),
        {
          "@type": "ListItem",
          position: catObj ? 4 : 3,
          name: product.name,
          item: canonicalUrl,
        },
      ],
    };

    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      sku: product.sku,
      category: product.category,
      description: product.description,
      image: (product.images || []).map((img) => `${baseUrl}/${img}`),
      brand: { "@type": "Brand", name: store.name },
      offers: {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: store.currency,
        price: String(product.discountedPrice),
        availability: product.inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    };

    [breadcrumbSchema, productSchema].forEach((schema) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    const discount = calculateDiscountPercentage(
      product.originalPrice,
      product.discountedPrice
    );
    let images = product.images?.length ? product.images : ["images/hero-editorial.jpg"];
    const related = products
      .filter((p) => p.category === product.category && p.id !== product.id)
      .slice(0, 4);

    let activeImgIdx = 0;
    let selectedSize = "";
    let selectedColor = "";
    let quantity = 1;

    container.innerHTML = `
      <div class="container section" style="padding-top: 1.5rem">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          <ol>
            <li><a href="index.html">Home</a></li>
            <li><a href="shop.html">Shop</a></li>
            ${catObj ? `<li><a href="${escapeHtml(catObj.page)}">${escapeHtml(catObj.name)}</a></li>` : ""}
            <li><span aria-current="page">${escapeHtml(product.name)}</span></li>
          </ol>
        </nav>

        <div class="pdp-grid" style="margin-top: 1rem">
          <div>
            <img
              id="pdp-main-img"
              src="${escapeHtml(images[0])}"
              alt="${escapeHtml(product.imageAlts?.[0] || product.name)}"
              class="pdp-main-img"
              width="900"
              height="1125"
              fetchpriority="high"
            />
            ${
              images.length > 1
                ? `<div class="pdp-thumbs" id="pdp-thumbs">
                    ${images
                      .map(
                        (img, idx) => `
                        <button
                          type="button"
                          class="pdp-thumb-btn"
                          data-idx="${idx}"
                          aria-pressed="${idx === 0 ? "true" : "false"}"
                          aria-label="View image ${idx + 1} of ${escapeHtml(product.name)}"
                        >
                          <img src="${escapeHtml(img)}" alt="${escapeHtml(product.imageAlts?.[idx] || product.name)}" width="80" height="100" />
                        </button>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>

          <div>
            <p style="font-size: 0.8rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-concrete); margin: 0 0 0.5rem">
              ${escapeHtml(product.category)} &middot; SKU: ${escapeHtml(product.sku)}
            </p>

            <h1 style="font-family: var(--font-display); font-size: clamp(2.25rem, 4vw, 3.25rem); line-height: 1.05; margin: 0 0 1rem; letter-spacing: 0.03em">
              ${escapeHtml(product.name)}
            </h1>

            <div class="price-row" style="font-size: 1.25rem; margin-bottom: 0.75rem">
              <span class="price-current" style="font-size: 1.5rem">${formatPrice(product.discountedPrice)}</span>
              ${
                discount > 0
                  ? `<span class="price-original" style="font-size: 1.1rem">${formatPrice(product.originalPrice)}</span>
                     <span class="price-discount">${discount}% OFF</span>`
                  : ""
              }
            </div>

            <p style="font-size: 0.85rem; font-weight: 600; color: ${product.inStock ? "var(--bg-ivory)" : "#fca5a5"}; margin: 0 0 1.5rem">
              Availability: ${product.inStock ? "In Stock (Made to Order)" : "Out of Stock"}
            </p>

            <div class="selector-group">
              <div class="selector-label">
                <span>Size *</span>
                <button
                  type="button"
                  id="open-size-guide-btn"
                  style="background: none; border: none; text-decoration: underline; cursor: pointer; font-size: 0.8rem; padding: 0.25rem"
                >
                  Size Guide
                </button>
              </div>
              <div class="option-pills" id="size-pills" role="group" aria-label="Select size">
                ${product.sizes
                  .map(
                    (size) =>
                      `<button type="button" class="option-pill" data-size="${escapeHtml(size)}" aria-pressed="false">${escapeHtml(size)}</button>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="selector-group">
              <div class="selector-label"><span>Colour *</span></div>
              <div class="option-pills" id="color-pills" role="group" aria-label="Select colour">
                ${product.colors
                  .map(
                    (color) =>
                      `<button type="button" class="option-pill" data-color="${escapeHtml(color)}" aria-pressed="false">${escapeHtml(color)}</button>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="selector-group">
              <div class="selector-label"><span>Quantity</span></div>
              <div class="qty-stepper">
                <button type="button" id="pdp-qty-dec" aria-label="Decrease quantity">&minus;</button>
                <span id="pdp-qty-val" aria-live="polite">1</span>
                <button type="button" id="pdp-qty-inc" aria-label="Increase quantity">+</button>
              </div>
            </div>

            <div id="pdp-error" class="alert-box alert-error" role="alert" style="display: none"></div>
            <div id="pdp-added-notice" class="alert-box" role="status" style="display: none"></div>

            <div style="display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 1.5rem">
              <button type="button" id="add-to-cart-btn" class="btn btn-secondary" style="flex: 1 1 180px">
                Add to Cart
              </button>
              <button type="button" id="buy-now-btn" class="btn btn-primary" style="flex: 1 1 180px">
                Buy Now
              </button>
            </div>

            <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid var(--border-dark)">
              <h2 style="font-family: var(--font-display); font-size: 1.4rem; letter-spacing: 0.06em; margin: 0 0 0.5rem">
                Product Description
              </h2>
              <p style="color: var(--text-concrete); margin: 0 0 1.25rem">${escapeHtml(product.description)}</p>

              <h3 style="font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase; margin: 0 0 0.4rem">
                Shipping &amp; Returns
              </h3>
              <p style="color: var(--text-concrete); font-size: 0.9rem; margin: 0">
                Orders are requested via WhatsApp and confirmed personally. Garments are fulfilled on demand. Review our
                <a href="shipping.html" style="text-decoration: underline">Shipping Policy</a> and
                <a href="returns.html" style="text-decoration: underline">Return &amp; Refund Policy</a>.
              </p>
            </div>
          </div>
        </div>

        ${
          related.length > 0
            ? `<section style="margin-top: 4rem" aria-labelledby="related-heading">
                <div class="section-header">
                  <h2 id="related-heading" class="section-title">MORE IN ${escapeHtml(product.category.toUpperCase())}</h2>
                </div>
                <div class="grid-4">
                  ${related.map(renderProductCardHTML).join("")}
                </div>
              </section>`
            : ""
        }
      </div>

      <dialog id="size-guide-dialog" class="vylk-dialog" closedby="any" aria-labelledby="size-guide-title">
        <div class="dialog-header">
          <h1 id="size-guide-title" class="dialog-title">Size Guide (Inches)</h1>
          <button type="button" id="close-size-guide-btn" class="icon-btn" aria-label="Close size guide">✕</button>
        </div>
        <p style="color: var(--text-concrete); font-size: 0.9rem; margin-top: 0">
          Placeholder measurements — update with your exact Qikink garment spec chart.
        </p>
        <table class="size-table">
          <thead>
            <tr>
              <th scope="col">Size</th>
              <th scope="col">Chest (in)</th>
              <th scope="col">Length (in)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>S</td><td>40</td><td>27</td></tr>
            <tr><td>M</td><td>42</td><td>28</td></tr>
            <tr><td>L</td><td>44</td><td>29</td></tr>
            <tr><td>XL</td><td>46</td><td>30</td></tr>
            <tr><td>XXL</td><td>48</td><td>31</td></tr>
          </tbody>
        </table>
      </dialog>
    `;

    const mainImgEl = document.getElementById("pdp-main-img");
    const errorEl = document.getElementById("pdp-error");
    const noticeEl = document.getElementById("pdp-added-notice");
    const qtyEl = document.getElementById("pdp-qty-val");
    const sizeGuideDialog = document.getElementById("size-guide-dialog");
    setupDialogBackdropFallback(sizeGuideDialog);

    document.getElementById("open-size-guide-btn")?.addEventListener("click", () => {
      sizeGuideDialog?.showModal();
    });
    document.getElementById("close-size-guide-btn")?.addEventListener("click", () => {
      sizeGuideDialog?.close();
    });

    // document.querySelectorAll("#pdp-thumbs .pdp-thumb-btn").forEach((btn) => {
    //   btn.addEventListener("click", () => {
    //     activeImgIdx = Number(btn.dataset.idx);
    //     if (mainImgEl) {
    //       mainImgEl.src = images[activeImgIdx];
    //       mainImgEl.alt =
    //         product.imageAlts?.[activeImgIdx] || `${product.name} view ${activeImgIdx + 1}`;
    //     }
    //     document.querySelectorAll("#pdp-thumbs .pdp-thumb-btn").forEach((b) => {
    //       b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    //     });
    //   });
    // });
    
    const thumbsEl = document.getElementById("pdp-thumbs");

function renderProductGallery() {
  if (!mainImgEl) return;

  activeImgIdx = 0;

  // Update main product image
  mainImgEl.src = images[0];
  mainImgEl.alt = `${product.name} ${selectedColor} front view`;

  if (!thumbsEl) return;

  // Rebuild thumbnails for the selected colour
  thumbsEl.innerHTML = images.map((img, idx) => `
    <button
      type="button"
      class="pdp-thumb-btn"
      data-idx="${idx}"
      aria-pressed="${idx === 0 ? "true" : "false"}"
      aria-label="View image ${idx + 1}"
    >
      <img
        src="${escapeHtml(img)}"
        alt="${escapeHtml(product.name)} view ${idx + 1}"
        width="80"
        height="100"
      />
    </button>
  `).join("");

  // Add thumbnail click events
  thumbsEl.querySelectorAll(".pdp-thumb-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeImgIdx = Number(btn.dataset.idx);

      mainImgEl.src = images[activeImgIdx];
      mainImgEl.alt = `${product.name} ${selectedColor} view ${activeImgIdx + 1}`;

      thumbsEl.querySelectorAll(".pdp-thumb-btn").forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
    });
  });
}

renderProductGallery();

    document.querySelectorAll("#size-pills .option-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.dataset.size;
        document.querySelectorAll("#size-pills .option-pill").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        errorEl.style.display = "none";
        noticeEl.style.display = "none";
      });
    });

    document.querySelectorAll("#color-pills .option-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedColor = btn.dataset.color;

        document.querySelectorAll("#color-pills .option-pill").forEach((b) => {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });

        // Load images for the selected colour
        if (product.colorImages?.[selectedColor]?.length) {
          images = product.colorImages[selectedColor];
          renderProductGallery();
        }

        errorEl.style.display = "none";
        noticeEl.style.display = "none";
      });
    });

    document.getElementById("pdp-qty-dec")?.addEventListener("click", () => {
      quantity = Math.max(1, quantity - 1);
      if (qtyEl) qtyEl.textContent = String(quantity);
    });

    document.getElementById("pdp-qty-inc")?.addEventListener("click", () => {
      quantity += 1;
      if (qtyEl) qtyEl.textContent = String(quantity);
    });

    function validateSelection() {
      let msg = "";
      if (!product.inStock) {
        msg = "This item is currently out of stock.";
      } else if (!selectedSize && !selectedColor) {
        msg = "Please select a size and a colour before continuing.";
      } else if (!selectedSize) {
        msg = "Please select a required size.";
      } else if (!selectedColor) {
        msg = "Please select a required colour.";
      }
      if (msg) {
        errorEl.textContent = msg;
        errorEl.style.display = "block";
        return false;
      }
      errorEl.style.display = "none";
      return true;
    }

    document.getElementById("add-to-cart-btn")?.addEventListener("click", () => {
      if (!validateSelection()) return;
      addToCart(product, { size: selectedSize, color: selectedColor, quantity });
      noticeEl.innerHTML = `Added to cart (${escapeHtml(selectedSize)}, ${escapeHtml(selectedColor)}). <a href="cart.html" style="text-decoration: underline; font-weight: 700">View Cart &amp; Order via WhatsApp &rarr;</a>`;
      noticeEl.style.display = "block";
    });

    document.getElementById("buy-now-btn")?.addEventListener("click", () => {
      if (!validateSelection()) return;
      addToCart(product, { size: selectedSize, color: selectedColor, quantity });
      window.location.href = "cart.html";
    });
  }

  document.addEventListener("DOMContentLoaded", initProductPage);
})();
