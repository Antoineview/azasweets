let homeShelves = null;

function shelfItemHtml(product) {
  return `<a class="shelf-item" href="product.html?id=${product.id}">
    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <span class="shelf-tag">${escapeHtml(product.name)} · ${formatPrice(product.price)}</span>
  </a>`;
}

function kallaxSurfacesHtml() {
  return '<span class="kx-ceiling"></span><span class="kx-wall kx-left"></span><span class="kx-wall kx-right"></span><span class="kx-floor"></span>';
}

function kallaxCellHtml(product) {
  return `<a class="kallax-cell" href="product.html?id=${product.id}">
    ${kallaxSurfacesHtml()}
    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <span class="kallax-tag">
      <span class="kallax-tag-name">${escapeHtml(product.name)}</span>
      <span class="kallax-tag-price">${formatPrice(product.price)}</span>
    </span>
  </a>`;
}

function shelfChunkSize() {
  if (window.matchMedia('(max-width: 640px)').matches) {
    return 2;
  }
  if (window.matchMedia('(max-width: 980px)').matches) {
    return 3;
  }
  return Infinity;
}

function padKallaxGrid(element) {
  const grid = element.querySelector('.kallax-grid');
  if (!grid) {
    return;
  }
  grid.querySelectorAll('.kallax-empty').forEach(cell => cell.remove());
  const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  const remainder = grid.children.length % columns;
  if (remainder !== 0) {
    for (let index = 0; index < columns - remainder; index += 1) {
      const cell = document.createElement('div');
      cell.className = 'kallax-cell kallax-empty';
      cell.innerHTML = kallaxSurfacesHtml();
      grid.appendChild(cell);
    }
  }
}

function renderShelf(element, items) {
  if (siteTheme() === 'kallax') {
    element.classList.add('kallax-unit');
    element.innerHTML = `<div class="kallax-grid">${items.map(kallaxCellHtml).join('')}</div>`;
    padKallaxGrid(element);
    return;
  }
  element.classList.remove('kallax-unit');
  const size = shelfChunkSize();
  const groups = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push(items.slice(index, index + size));
  }
  element.innerHTML = groups.map(group => `<div class="shelf-opening">
    <div class="shelf-ceiling"></div>
    <div class="shelf-wall wall-left"></div>
    <div class="shelf-wall wall-right"></div>
    <div class="shelf-floor"></div>
    <div class="shelf-row">${group.map(shelfItemHtml).join('')}</div>
  </div>`).join('');
}

function renderAllShelves() {
  if (!homeShelves) {
    return;
  }
  renderShelf(document.getElementById('featuredShelf'), homeShelves.featured);
  const shelves = [document.getElementById('categoryShelfA'), document.getElementById('categoryShelfB')];
  shelves.forEach((shelf, index) => {
    if (homeShelves.showcased[index]) {
      renderShelf(shelf, homeShelves.showcased[index]);
    }
  });
}

async function loadHome() {
  const { products } = await apiRequest('products.php');
  const featured = products.slice(-5).reverse();
  const byCategory = new Map();
  for (const product of products) {
    if (!byCategory.has(product.category)) {
      byCategory.set(product.category, []);
    }
    byCategory.get(product.category).push(product);
  }
  const showcased = [...byCategory.entries()]
    .filter(([, items]) => items.length >= 3)
    .slice(0, 2)
    .map(([, items]) => items.slice(0, 3));
  homeShelves = { featured, showcased };
  renderAllShelves();
}

['(max-width: 640px)', '(max-width: 980px)'].forEach(query => {
  window.matchMedia(query).addEventListener('change', renderAllShelves);
});

let kallaxResizeTimer = null;

window.addEventListener('resize', () => {
  if (siteTheme() !== 'kallax') {
    return;
  }
  clearTimeout(kallaxResizeTimer);
  kallaxResizeTimer = setTimeout(() => {
    document.querySelectorAll('.kallax-unit').forEach(padKallaxGrid);
  }, 150);
});

window.addEventListener('azasweets-theme', renderAllShelves);

document.addEventListener('DOMContentLoaded', loadHome);
