# VYLKCLO — Vanilla HTML, CSS & JavaScript Storefront

A simple, static streetwear storefront for **VYLKCLO** built with plain **HTML5, CSS3, and Vanilla JavaScript (ES6+)**—no React, no Vite, no npm, and no build step required.

---

## 1. Local Usage with VS Code Live Server

1. Open the `vylkclo-vanilla` folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey).
3. Right-click `index.html` and select **Open with Live Server**.
4. Edit any file, press **Ctrl + S**, and the browser updates immediately.

---

## 2. Managing Products (`js/products.js`)

All products across the homepage, shop, category pages, product details, cart, and WhatsApp order messages come from the single `products` array in `js/products.js`.

### Add a Product
1. Open `js/products.js`.
2. Copy an existing product object `{ ... },`.
3. Give it a unique `id`, `slug`, and `sku`.
4. Update `name`, `category` (`"Oversized T-Shirts"`, `"T-Shirts"`, or `"Hoodies"`), `originalPrice`, `discountedPrice`, `sizes`, `colors`, `description`, and `images`.
5. Save (`Ctrl + S`).

### Change Prices
1. Open `js/products.js`.
2. Edit `originalPrice` and `discountedPrice` for the product.
3. Save. The discount percentage badge (`% OFF`) is calculated automatically.

### Delete a Product
1. Open `js/products.js`.
2. Remove that product's `{ ... },` object from the `products` array.
3. Save.

### Replace Product Images
1. Put your product image inside the `images/` folder (e.g., `images/black-tee-front.webp`).
2. Update the `images: [ ... ]` array in `js/products.js` with the relative path `"images/black-tee-front.webp"`.
3. Save.

---

## 3. Changing Contact Info & Store Settings (`js/store.js`)

Open `js/store.js` to edit:
- `phone` and `whatsappNumber` (updates every `tel:` and `https://wa.me/` link across the entire website)
- `email` (updates every `mailto:` link across the entire website)
- `announcement` (updates the top announcement bar on every page)
- `instagram` (add your Instagram URL to show the Instagram link in the footer and homepage)
- `logoPath` (currently `"images/vylkclo-logo.svg"`)

---

## 4. Changing the Homepage Hero Image

1. Put your new hero image inside `images/` (for example `images/hero-editorial.jpg`).
2. If you use a different filename, update `src="images/hero-editorial.jpg"` and the `<link rel="preload" as="image" href="images/hero-editorial.jpg" ...>` tag inside `index.html`.

---

## 5. WhatsApp Ordering & Qikink Fulfilment

- Customers select a required **Size** and **Colour**, add items to the cart (`localStorage`), and fill in their delivery address on `cart.html`.
- Clicking **ORDER NOW** opens WhatsApp with a prefilled message containing customer details, full address, SKU, size, colour, quantity, unit price, subtotals, and total.
- Opening WhatsApp **does not** confirm an order. The customer must send the message manually, and you personally confirm availability, shipping, and payment options before manually creating the order in **Qikink**.

---

## 6. Submitting to Google Search Console (SEO)

1. Deploy the `vylkclo-vanilla` folder to your HTTPS host (e.g., Cloudflare Pages at `https://vylkclo.pages.dev`).
2. Update `siteUrl` in `js/store.js`, canonical links, and `sitemap.xml` / `robots.txt` if you connect a custom domain.
3. Open [Google Search Console](https://search.google.com/search-console), add your property, and verify ownership.
4. Go to **Sitemaps** and submit `sitemap.xml`.
5. Note: Static pages (`index.html`, `shop.html`, `tshirts.html`, `oversized-tshirts.html`, `hoodies.html`, `about.html`, `contact.html`, `faq.html`, `shipping.html`, `returns.html`) have built-in HTML content and metadata, while `product.html?slug=...` loads product details dynamically via JavaScript. Whenever you add a new product in `js/products.js`, also add its `product.html?slug=...` URL to `sitemap.xml`.
