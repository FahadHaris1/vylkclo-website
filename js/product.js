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
                <span>Size * <span id="pdp-fit-badge" class="fit-inline-badge" style="display: none"></span></span>
                <div class="size-guide-triggers">
                  <button
                    type="button"
                    id="open-size-guide-btn"
                    class="size-guide-trigger-btn"
                  >
                    Find Your Perfect Fit
                  </button>
                  <button
                    type="button"
                    id="open-size-chart-btn"
                    class="size-chart-trigger-btn"
                  >
                    Size Chart
                  </button>
                </div>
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

      <dialog id="size-guide-dialog" class="vylk-dialog size-guide-dialog" closedby="any" aria-labelledby="size-guide-title">
        <div class="dialog-header">
          <h1 id="size-guide-title" class="dialog-title">FIND YOUR PERFECT FIT</h1>
          <button type="button" id="close-size-guide-btn" class="icon-btn" aria-label="Close size guide">✕</button>
        </div>
        <div id="size-guide-body"></div>
      </dialog>
    `;

    const mainImgEl = document.getElementById("pdp-main-img");
    const errorEl = document.getElementById("pdp-error");
    const noticeEl = document.getElementById("pdp-added-notice");
    const qtyEl = document.getElementById("pdp-qty-val");
    const sizeGuideDialog = document.getElementById("size-guide-dialog");
    setupDialogBackdropFallback(sizeGuideDialog);

    function selectSizeProgrammatically(sizeValue) {
      if (!sizeValue) return;
      const pill = Array.from(
        document.querySelectorAll("#size-pills .option-pill")
      ).find((b) => b.dataset.size === sizeValue);
      if (!pill) return;
      selectedSize = sizeValue;
      document.querySelectorAll("#size-pills .option-pill").forEach((b) => {
        b.setAttribute("aria-pressed", b === pill ? "true" : "false");
      });
      errorEl.style.display = "none";
      noticeEl.style.display = "none";
    }

    function initSizeGuideUI() {
      const bodyEl = document.getElementById("size-guide-body");
      const titleEl = document.getElementById("size-guide-title");
      const openFitBtn = document.getElementById("open-size-guide-btn");
      const openChartBtn = document.getElementById("open-size-chart-btn");
      const closeBtn = document.getElementById("close-size-guide-btn");
      const fitBadgeEl = document.getElementById("pdp-fit-badge");
      const sg = window.VylkSizeGuide;

      if (!bodyEl || !sg) return;

      const chart = sg.getSizeChartForProduct(product);

      if (!chart) {
        if (titleEl) titleEl.textContent = "SIZE & FIT";
        bodyEl.innerHTML = `
          <div class="alert-box" style="margin-top: 0">
            <p style="margin: 0 0 0.5rem; font-weight: 600">Size chart unavailable</p>
            <p style="margin: 0; color: var(--text-concrete); font-size: 0.9rem">
              A confirmed size chart and fit recommendation are not yet available for
              <strong>${escapeHtml(product.name)}</strong>. Please refer to the product
              description or contact us on WhatsApp for sizing assistance.
            </p>
          </div>
        `;
        openFitBtn?.addEventListener("click", () => sizeGuideDialog?.showModal());
        openChartBtn?.addEventListener("click", () => sizeGuideDialog?.showModal());
        closeBtn?.addEventListener("click", () => sizeGuideDialog?.close());
        return;
      }

      const optType = chart.optionalMeasurement;
      const optLabel =
        optType === "waist"
          ? "Waist Measurement (Optional)"
          : "Chest Measurement (Optional)";
      const optHint =
        optType === "waist"
          ? "Measure around your natural waist for higher accuracy."
          : "Measure around the fullest part of your chest for higher accuracy.";
      const optPlaceholderIn = optType === "waist" ? "e.g. 32" : "e.g. 39";
      const optPlaceholderCm = optType === "waist" ? "e.g. 81" : "e.g. 99";

      bodyEl.innerHTML = `
        <div class="fit-tabs" role="tablist" aria-label="Sizing options">
          <button type="button" role="tab" id="tab-fit-finder" class="fit-tab" aria-selected="true" aria-controls="fit-finder-panel">
            Find Your Perfect Fit
          </button>
          <button type="button" role="tab" id="tab-size-chart" class="fit-tab" aria-selected="false" aria-controls="size-chart-panel">
            Size Chart
          </button>
        </div>

        <section id="fit-finder-panel" role="tabpanel" aria-labelledby="tab-fit-finder" class="fit-panel">
          <p class="fit-subtitle">
            For <strong>${escapeHtml(chart.title)}</strong> &middot; Enter your details for a tailored size estimate.
          </p>

          <form id="fit-finder-form" novalidate class="fit-form">
            <!-- A. Height -->
            <div class="fit-field-group">
              <div class="fit-field-header">
                <label id="fit-height-label" for="fit-height-cm">Height <span aria-hidden="true">*</span></label>
                <div class="unit-toggle" role="group" aria-label="Height unit">
                  <button type="button" class="unit-btn" data-height-unit="cm" aria-pressed="true">cm</button>
                  <button type="button" class="unit-btn" data-height-unit="ftin" aria-pressed="false">ft / in</button>
                </div>
              </div>

              <div id="height-cm-wrap" class="fit-input-row">
                <input
                  id="fit-height-cm"
                  name="heightCm"
                  type="number"
                  inputmode="decimal"
                  min="120"
                  max="230"
                  step="1"
                  placeholder="e.g. 175"
                  aria-describedby="fit-height-equiv fit-height-err"
                />
                <span class="unit-suffix">cm</span>
              </div>

              <div id="height-ftin-wrap" class="fit-ftin-row" hidden>
                <div class="fit-input-row">
                  <input
                    id="fit-height-ft"
                    name="heightFt"
                    type="number"
                    inputmode="numeric"
                    min="4"
                    max="7"
                    step="1"
                    placeholder="5"
                    aria-label="Height in feet"
                    aria-describedby="fit-height-equiv fit-height-err"
                  />
                  <span class="unit-suffix">ft</span>
                </div>
                <div class="fit-input-row">
                  <input
                    id="fit-height-in"
                    name="heightIn"
                    type="number"
                    inputmode="numeric"
                    min="0"
                    max="11"
                    step="1"
                    placeholder="9"
                    aria-label="Height in inches"
                    aria-describedby="fit-height-equiv fit-height-err"
                  />
                  <span class="unit-suffix">in</span>
                </div>
              </div>

              <p id="fit-height-equiv" class="fit-equiv" aria-live="polite"></p>
              <p id="fit-height-err" class="field-error fit-err" role="alert" hidden></p>
            </div>

            <!-- B. Weight -->
            <div class="fit-field-group">
              <div class="fit-field-header">
                <label for="fit-weight-val">Weight <span aria-hidden="true">*</span></label>
                <div class="unit-toggle" role="group" aria-label="Weight unit">
                  <button type="button" class="unit-btn" data-weight-unit="kg" aria-pressed="true">kg</button>
                  <button type="button" class="unit-btn" data-weight-unit="lbs" aria-pressed="false">lbs</button>
                </div>
              </div>

              <div class="fit-input-row">
                <input
                  id="fit-weight-val"
                  name="weight"
                  type="number"
                  inputmode="decimal"
                  min="30"
                  max="200"
                  step="0.5"
                  placeholder="e.g. 70"
                  aria-describedby="fit-weight-equiv fit-weight-err"
                />
                <span id="fit-weight-suffix" class="unit-suffix">kg</span>
              </div>

              <p id="fit-weight-equiv" class="fit-equiv" aria-live="polite"></p>
              <p id="fit-weight-err" class="field-error fit-err" role="alert" hidden></p>
            </div>

            <!-- C. Body Type -->
            <fieldset class="fit-fieldset">
              <legend>Body Type <span aria-hidden="true">*</span></legend>
              <div class="body-type-grid">
                <label class="body-type-card">
                  <input type="radio" name="bodyType" value="slim" class="visually-hidden" />
                  <span class="body-type-title">Slim</span>
                  <span class="body-type-desc">Lean / narrow frame</span>
                </label>
                <label class="body-type-card">
                  <input type="radio" name="bodyType" value="regular" class="visually-hidden" />
                  <span class="body-type-title">Regular</span>
                  <span class="body-type-desc">Balanced build</span>
                </label>
                <label class="body-type-card">
                  <input type="radio" name="bodyType" value="broad" class="visually-hidden" />
                  <span class="body-type-title">Broad</span>
                  <span class="body-type-desc">Wider / fuller build</span>
                </label>
              </div>
              <p id="fit-bodytype-err" class="field-error fit-err" role="alert" hidden></p>
            </fieldset>

            <!-- D. Additional Optional Measurement -->
            <div class="fit-field-group">
              <div class="fit-field-header">
                <label for="fit-opt-val">${escapeHtml(optLabel)}</label>
                <div class="unit-toggle" role="group" aria-label="Optional measurement unit">
                  <button type="button" class="unit-btn" data-opt-unit="in" aria-pressed="true">in</button>
                  <button type="button" class="unit-btn" data-opt-unit="cm" aria-pressed="false">cm</button>
                </div>
              </div>
              <p class="fit-hint">${escapeHtml(optHint)}</p>
              <div class="fit-input-row">
                <input
                  id="fit-opt-val"
                  name="optionalMeasurement"
                  type="number"
                  inputmode="decimal"
                  step="0.5"
                  placeholder="${escapeHtml(optPlaceholderIn)}"
                  aria-describedby="fit-opt-equiv fit-opt-err"
                />
                <span id="fit-opt-suffix" class="unit-suffix">in</span>
              </div>
              <p id="fit-opt-equiv" class="fit-equiv" aria-live="polite"></p>
              <p id="fit-opt-err" class="field-error fit-err" role="alert" hidden></p>
            </div>

            <button type="submit" id="fit-submit-btn" class="btn btn-primary fit-submit-btn">
              Find My Size
            </button>
          </form>

          <div id="fit-result-card" class="fit-result-card" aria-live="polite" hidden></div>
        </section>

        <section id="size-chart-panel" role="tabpanel" aria-labelledby="tab-size-chart" class="fit-panel" hidden>
          <p class="fit-subtitle">
            <strong>${escapeHtml(chart.title)}</strong> &mdash; Garment Measurements (Inches)
          </p>
          <div class="size-table-wrap">
            <table class="size-table" id="pdp-size-table">
              <thead>
                <tr>
                  ${chart.columns
                    .map((col) => `<th scope="col">${escapeHtml(col.label)}</th>`)
                    .join("")}
                </tr>
              </thead>
              <tbody>
                ${chart.rows
                  .map(
                    (row) => `
                  <tr data-chart-size="${escapeHtml(row.size)}">
                    ${chart.columns
                      .map((col) => `<td>${escapeHtml(row[col.key])}</td>`)
                      .join("")}
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <p class="fit-hint" style="margin-top: 0.75rem">
            Measurements are taken flat/garment-level in inches. You can select any available size on the product page.
          </p>
        </section>
      `;

      // Tab switching
      const tabFit = document.getElementById("tab-fit-finder");
      const tabChart = document.getElementById("tab-size-chart");
      const panelFit = document.getElementById("fit-finder-panel");
      const panelChart = document.getElementById("size-chart-panel");

      function switchTab(target) {
        const isFit = target === "fit";
        tabFit?.setAttribute("aria-selected", String(isFit));
        tabChart?.setAttribute("aria-selected", String(!isFit));
        if (panelFit) panelFit.hidden = !isFit;
        if (panelChart) panelChart.hidden = isFit;
        if (titleEl) {
          titleEl.textContent = isFit ? "FIND YOUR PERFECT FIT" : "SIZE CHART (INCHES)";
        }
      }

      tabFit?.addEventListener("click", () => switchTab("fit"));
      tabChart?.addEventListener("click", () => switchTab("chart"));

      openFitBtn?.addEventListener("click", () => {
        switchTab("fit");
        sizeGuideDialog?.showModal();
      });
      openChartBtn?.addEventListener("click", () => {
        switchTab("chart");
        sizeGuideDialog?.showModal();
      });
      closeBtn?.addEventListener("click", () => sizeGuideDialog?.close());

      // Form state & elements
      let heightUnit = "cm";
      let weightUnit = "kg";
      let optUnit = "in";
      let lastRecommendedChartSize = null;

      const heightCmInput = document.getElementById("fit-height-cm");
      const heightFtInput = document.getElementById("fit-height-ft");
      const heightInInput = document.getElementById("fit-height-in");
      const heightCmWrap = document.getElementById("height-cm-wrap");
      const heightFtInWrap = document.getElementById("height-ftin-wrap");
      const heightEquivEl = document.getElementById("fit-height-equiv");
      const heightErrEl = document.getElementById("fit-height-err");

      const weightInput = document.getElementById("fit-weight-val");
      const weightSuffixEl = document.getElementById("fit-weight-suffix");
      const weightEquivEl = document.getElementById("fit-weight-equiv");
      const weightErrEl = document.getElementById("fit-weight-err");

      const bodyTypeErrEl = document.getElementById("fit-bodytype-err");

      const optInput = document.getElementById("fit-opt-val");
      const optSuffixEl = document.getElementById("fit-opt-suffix");
      const optEquivEl = document.getElementById("fit-opt-equiv");
      const optErrEl = document.getElementById("fit-opt-err");

      const resultCardEl = document.getElementById("fit-result-card");

      function showFieldError(errEl, msg) {
        if (!errEl) return;
        if (msg) {
          errEl.textContent = msg;
          errEl.hidden = false;
        } else {
          errEl.textContent = "";
          errEl.hidden = true;
        }
      }

      function updateHeightEquiv() {
        if (!heightEquivEl) return;
        if (heightUnit === "cm") {
          const res = sg.validateHeightCm(heightCmInput?.value);
          if (res.valid) {
            const { ft, inches } = sg.cmToFtIn(res.cm);
            heightEquivEl.textContent = `≈ ${ft} ft ${inches} in`;
          } else {
            heightEquivEl.textContent = "";
          }
        } else {
          const res = sg.validateHeightFtIn(
            heightFtInput?.value,
            heightInInput?.value
          );
          if (res.valid) {
            heightEquivEl.textContent = `≈ ${res.cm} cm`;
          } else {
            heightEquivEl.textContent = "";
          }
        }
      }

      function updateWeightEquiv() {
        if (!weightEquivEl) return;
        if (weightUnit === "kg") {
          const res = sg.validateWeightKg(weightInput?.value);
          weightEquivEl.textContent = res.valid
            ? `≈ ${sg.kgToLbs(res.kg)} lbs`
            : "";
        } else {
          const res = sg.validateWeightLbs(weightInput?.value);
          weightEquivEl.textContent = res.valid ? `≈ ${res.kg} kg` : "";
        }
      }

      function updateOptEquiv() {
        if (!optEquivEl) return;
        const res = sg.validateOptionalMeasurement(
          optInput?.value,
          optUnit,
          optType
        );
        if (res.provided && res.valid) {
          if (optUnit === "in") {
            optEquivEl.textContent = `≈ ${sg.inToCm(res.inches)} cm`;
          } else {
            optEquivEl.textContent = `≈ ${Math.round(res.inches * 10) / 10} in`;
          }
        } else {
          optEquivEl.textContent = "";
        }
      }

      // Unit toggles with automatic conversion
      bodyEl.querySelectorAll("[data-height-unit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextUnit = btn.dataset.heightUnit;
          if (nextUnit === heightUnit) return;

          if (nextUnit === "ftin") {
            const check = sg.validateHeightCm(heightCmInput?.value);
            if (check.valid) {
              const { ft, inches } = sg.cmToFtIn(check.cm);
              if (heightFtInput) heightFtInput.value = String(ft);
              if (heightInInput) heightInInput.value = String(inches);
            }
          } else {
            const check = sg.validateHeightFtIn(
              heightFtInput?.value,
              heightInInput?.value
            );
            if (check.valid && heightCmInput) {
              heightCmInput.value = String(check.cm);
            }
          }

          heightUnit = nextUnit;
          bodyEl.querySelectorAll("[data-height-unit]").forEach((b) => {
            b.setAttribute(
              "aria-pressed",
              b.dataset.heightUnit === heightUnit ? "true" : "false"
            );
          });
          if (heightCmWrap) heightCmWrap.hidden = heightUnit !== "cm";
          if (heightFtInWrap) heightFtInWrap.hidden = heightUnit !== "ftin";
          showFieldError(heightErrEl, "");
          updateHeightEquiv();
        });
      });

      bodyEl.querySelectorAll("[data-weight-unit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextUnit = btn.dataset.weightUnit;
          if (nextUnit === weightUnit) return;

          if (nextUnit === "lbs") {
            const check = sg.validateWeightKg(weightInput?.value);
            if (check.valid && weightInput) {
              weightInput.value = String(sg.kgToLbs(check.kg));
            }
            if (weightInput) {
              weightInput.min = "66";
              weightInput.max = "440";
              weightInput.placeholder = "e.g. 154";
            }
          } else {
            const check = sg.validateWeightLbs(weightInput?.value);
            if (check.valid && weightInput) {
              weightInput.value = String(check.kg);
            }
            if (weightInput) {
              weightInput.min = "30";
              weightInput.max = "200";
              weightInput.placeholder = "e.g. 70";
            }
          }

          weightUnit = nextUnit;
          if (weightSuffixEl) weightSuffixEl.textContent = weightUnit;
          bodyEl.querySelectorAll("[data-weight-unit]").forEach((b) => {
            b.setAttribute(
              "aria-pressed",
              b.dataset.weightUnit === weightUnit ? "true" : "false"
            );
          });
          showFieldError(weightErrEl, "");
          updateWeightEquiv();
        });
      });

      bodyEl.querySelectorAll("[data-opt-unit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextUnit = btn.dataset.optUnit;
          if (nextUnit === optUnit) return;

          const check = sg.validateOptionalMeasurement(
            optInput?.value,
            optUnit,
            optType
          );
          if (check.provided && check.valid && optInput) {
            optInput.value =
              nextUnit === "cm"
                ? String(Math.round(sg.inToCm(check.inches)))
                : String(Math.round(check.inches * 10) / 10);
          }

          optUnit = nextUnit;
          if (optSuffixEl) optSuffixEl.textContent = optUnit;
          if (optInput) {
            optInput.placeholder =
              optUnit === "cm" ? optPlaceholderCm : optPlaceholderIn;
          }
          bodyEl.querySelectorAll("[data-opt-unit]").forEach((b) => {
            b.setAttribute(
              "aria-pressed",
              b.dataset.optUnit === optUnit ? "true" : "false"
            );
          });
          showFieldError(optErrEl, "");
          updateOptEquiv();
        });
      });

      // Live equivalent updates + clear errors on input
      heightCmInput?.addEventListener("input", () => {
        showFieldError(heightErrEl, "");
        updateHeightEquiv();
      });
      heightFtInput?.addEventListener("input", () => {
        showFieldError(heightErrEl, "");
        updateHeightEquiv();
      });
      heightInInput?.addEventListener("input", () => {
        showFieldError(heightErrEl, "");
        updateHeightEquiv();
      });
      weightInput?.addEventListener("input", () => {
        showFieldError(weightErrEl, "");
        updateWeightEquiv();
      });
      optInput?.addEventListener("input", () => {
        showFieldError(optErrEl, "");
        updateOptEquiv();
      });
      bodyEl.querySelectorAll('input[name="bodyType"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          showFieldError(bodyTypeErrEl, "");
        });
      });

      // Form submission
      document
        .getElementById("fit-finder-form")
        ?.addEventListener("submit", (e) => {
          e.preventDefault();

          const heightRes =
            heightUnit === "cm"
              ? sg.validateHeightCm(heightCmInput?.value)
              : sg.validateHeightFtIn(
                  heightFtInput?.value,
                  heightInInput?.value
                );

          const weightRes =
            weightUnit === "kg"
              ? sg.validateWeightKg(weightInput?.value)
              : sg.validateWeightLbs(weightInput?.value);

          const selectedBodyType = bodyEl.querySelector(
            'input[name="bodyType"]:checked'
          )?.value;

          const optRes = sg.validateOptionalMeasurement(
            optInput?.value,
            optUnit,
            optType
          );

          showFieldError(heightErrEl, heightRes.valid ? "" : heightRes.error);
          showFieldError(weightErrEl, weightRes.valid ? "" : weightRes.error);
          showFieldError(
            bodyTypeErrEl,
            selectedBodyType ? "" : "Please select your body type."
          );
          showFieldError(optErrEl, optRes.valid ? "" : optRes.error);

          if (
            !heightRes.valid ||
            !weightRes.valid ||
            !selectedBodyType ||
            !optRes.valid
          ) {
            return;
          }

          const rec = sg.recommendSize(product, {
            heightCm: heightRes.cm,
            weightKg: weightRes.kg,
            bodyType: selectedBodyType,
            optionalInches: optRes.inches,
          });

          if (!resultCardEl) return;

          if (!rec.ok) {
            resultCardEl.innerHTML = `
              <p class="fit-result-kicker">FIT RECOMMENDATION</p>
              <p style="margin: 0.4rem 0 0; color: var(--text-concrete)">${escapeHtml(rec.reason)}</p>
              <div class="fit-result-actions">
                <button type="button" id="fit-open-chart-fallback" class="btn btn-secondary">View Size Chart</button>
              </div>
            `;
            resultCardEl.hidden = false;
            document
              .getElementById("fit-open-chart-fallback")
              ?.addEventListener("click", () => switchTab("chart"));
            return;
          }

          lastRecommendedChartSize = rec.chartSize;
          bodyEl
            .querySelectorAll("#pdp-size-table tbody tr")
            .forEach((tr) => {
              tr.classList.toggle(
                "is-recommended",
                tr.dataset.chartSize === lastRecommendedChartSize
              );
            });

          if (fitBadgeEl) {
            fitBadgeEl.textContent = `Recommended: ${rec.recommendedSize}`;
            fitBadgeEl.style.display = "inline-block";
          }

          resultCardEl.innerHTML = `
            <p class="fit-result-kicker">YOUR RECOMMENDED SIZE</p>
            <div class="fit-result-size">${escapeHtml(rec.recommendedSize)}</div>
            <p class="fit-result-explanation">${escapeHtml(rec.explanation)}</p>
            <p class="fit-result-disclaimer">${escapeHtml(rec.disclaimer)}</p>
            <div class="fit-result-actions">
              <button type="button" id="fit-apply-size-btn" class="btn btn-primary">
                Select Size ${escapeHtml(rec.recommendedSize)}
              </button>
              <button type="button" id="fit-view-chart-btn" class="btn btn-secondary">
                Inspect Size Chart
              </button>
            </div>
          `;
          resultCardEl.hidden = false;

          document
            .getElementById("fit-apply-size-btn")
            ?.addEventListener("click", () => {
              selectSizeProgrammatically(rec.recommendedSize);
              sizeGuideDialog?.close();
            });

          document
            .getElementById("fit-view-chart-btn")
            ?.addEventListener("click", () => {
              switchTab("chart");
            });
        });
    }

    initSizeGuideUI();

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
