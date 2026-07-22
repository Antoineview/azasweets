let homeShelves = null;

function shelfItemHtml(product) {
  return `<a class="shelf-item" href="product.html?id=${product.id}">
    <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
    <button class="quick-add" type="button" data-add="${product.id}" data-stock="${product.stock}" aria-label="Add ${escapeHtml(product.name)} to basket">+</button>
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
    <button class="quick-add" type="button" data-add="${product.id}" data-stock="${product.stock}" aria-label="Add ${escapeHtml(product.name)} to basket">+</button>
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
    element.innerHTML = `<div class="kallax-grid">${items.map(kallaxCellHtml).join('')}</div>`;
    padKallaxGrid(element);
    return;
  }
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

function categoryShelfHtml(category, items) {
  const inner = siteTheme() === 'kallax'
    ? `<div class="kallax-scroll">${items.map(kallaxCellHtml).join('')}</div>`
    : `<div class="shelf-opening scenery">
        <div class="shelf-ceiling"></div>
        <div class="shelf-wall wall-left"></div>
        <div class="shelf-wall wall-right"></div>
        <div class="shelf-floor"></div>
      </div>
      <div class="shelf-scroll">${items.map(shelfItemHtml).join('')}</div>`;
  return `<section class="shelf-unit category-shelf">
    <h2 class="plaque shelf-title">${escapeHtml(category)} · ${items.length}</h2>
    <div class="shelf-window">
      ${inner}
      <button class="shelf-arrow arrow-left" type="button" aria-label="Scroll left">‹</button>
      <button class="shelf-arrow arrow-right" type="button" aria-label="Scroll right">›</button>
    </div>
  </section>`;
}

function bindShelfScroll(windowEl) {
  const scroller = windowEl.querySelector('.shelf-scroll, .kallax-scroll');
  const left = windowEl.querySelector('.arrow-left');
  const right = windowEl.querySelector('.arrow-right');
  const update = () => {
    left.disabled = scroller.scrollLeft <= 4;
    right.disabled = scroller.scrollLeft >= scroller.scrollWidth - scroller.clientWidth - 4;
  };
  left.addEventListener('click', () => scroller.scrollBy({ left: -scroller.clientWidth * 0.8, behavior: 'smooth' }));
  right.addEventListener('click', () => scroller.scrollBy({ left: scroller.clientWidth * 0.8, behavior: 'smooth' }));
  scroller.addEventListener('scroll', update);
  update();
}

function renderAllShelves() {
  if (!homeShelves) {
    return;
  }
  renderShelf(document.getElementById('featuredShelf'), homeShelves.featured);
  const container = document.getElementById('categoryShelves');
  container.innerHTML = homeShelves.categories.map(([category, items]) => categoryShelfHtml(category, items)).join('');
  container.querySelectorAll('.shelf-window').forEach(bindShelfScroll);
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
  homeShelves = { featured, categories: [...byCategory.entries()] };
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
    document.querySelectorAll('.shelf-unit').forEach(padKallaxGrid);
  }, 150);
});

window.addEventListener('azasweets-theme', renderAllShelves);

document.addEventListener('DOMContentLoaded', loadHome);
