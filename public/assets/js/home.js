function shelfItemHtml(product) {
  return `<a class="shelf-item" href="product.html?id=${product.id}">
    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <span class="shelf-tag">${escapeHtml(product.name)} · ${formatPrice(product.price)}</span>
  </a>`;
}

function renderShelf(element, items) {
  element.innerHTML = `<div class="shelf-opening">
    <div class="shelf-ceiling"></div>
    <div class="shelf-wall wall-left"></div>
    <div class="shelf-wall wall-right"></div>
    <div class="shelf-floor"></div>
    <div class="shelf-row">${items.map(shelfItemHtml).join('')}</div>
  </div>`;
}

async function loadHome() {
  const { products } = await apiRequest('products.php');
  const featured = products.slice(-5).reverse();
  renderShelf(document.getElementById('featuredShelf'), featured);
  const byCategory = new Map();
  for (const product of products) {
    if (!byCategory.has(product.category)) {
      byCategory.set(product.category, []);
    }
    byCategory.get(product.category).push(product);
  }
  const showcased = [...byCategory.entries()].filter(([, items]) => items.length >= 3).slice(0, 2);
  const shelves = [document.getElementById('categoryShelfA'), document.getElementById('categoryShelfB')];
  shelves.forEach((shelf, index) => {
    if (showcased[index]) {
      renderShelf(shelf, showcased[index][1].slice(0, 3));
    }
  });
}

document.addEventListener('DOMContentLoaded', loadHome);
