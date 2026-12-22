(function () {
  const shopRoot = document.getElementById("shop-app");
  if (!shopRoot) return;

  const fixedCategory = shopRoot.dataset.category || "";
  const params = new URLSearchParams(window.location.search);
  let searchQuery = params.get("q") || "";
  let sortBy = "featured";
  let inStockOnly = false;

  const gridEl = document.getElementById("shop-products-grid");
  const countEl = document.getElementById("shop-products-count");
  const sortEl = document.getElementById("sort-select");
  const stockEl = document.getElementById("in-stock-checkbox");
  const clearSearchBtn = document.getElementById("clear-search-btn");

  function renderShop() {
    let list = products.slice();

    if (fixedCategory) {
      list = list.filter((p) => p.category === fixedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) => a.discountedPrice - b.discountedPrice);
    } else if (sortBy === "price-desc") {
      list.sort((a, b) => b.discountedPrice - a.discountedPrice);
    } else {
      list.sort((a, b) => Number(b.featured) - Number(a.featured));
    }

    if (countEl) {
      countEl.textContent = `${list.length} Products`;
    }

    if (clearSearchBtn) {
      if (searchQuery.trim()) {
        clearSearchBtn.style.display = "inline-flex";
        clearSearchBtn.textContent = `Clear "${searchQuery}" ✕`;
      } else {
        clearSearchBtn.style.display = "none";
      }
    }

    if (!gridEl) return;
    if (list.length === 0) {
      gridEl.className = "";
      gridEl.innerHTML = `
        <div class="alert-box">
          <p style="margin: 0">No products matched your current filter.</p>
        </div>
      `;
    } else {
      gridEl.className = "grid-4";
      gridEl.innerHTML = list.map(renderProductCardHTML).join("");
    }
  }

  sortEl?.addEventListener("change", (e) => {
    sortBy = e.target.value;
    renderShop();
  });

  stockEl?.addEventListener("change", (e) => {
    inStockOnly = e.target.checked;
    renderShop();
  });

  clearSearchBtn?.addEventListener("click", () => {
    searchQuery = "";
    const url = new URL(window.location.href);
    url.searchParams.delete("q");
    window.history.replaceState({}, "", url.toString());
    renderShop();
  });

  document.addEventListener("DOMContentLoaded", renderShop);
})();
