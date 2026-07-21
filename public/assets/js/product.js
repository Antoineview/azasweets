const ZOOM_LEVELS = [1, 1.6, 2.3];

let currentProduct = null;
let quantity = 1;
let favorited = false;

function renderThumbs(product) {
  const row = document.getElementById('thumbRow');
  row.innerHTML = ZOOM_LEVELS.map((zoom, index) => `
    <button class="thumb wood-slot${index === 0 ? ' selected' : ''}" type="button" data-zoom="${zoom}">
      <img src="${escapeHtml(product.image)}" alt="">
    </button>`).join('');
  row.querySelectorAll('.thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      row.querySelectorAll('.thumb').forEach(other => other.classList.remove('selected'));
      thumb.classList.add('selected');
      document.getElementById('mainImage').style.transform = `scale(${thumb.dataset.zoom})`;
    });
  });
}

function refreshAddButton() {
  const button = document.getElementById('addBasketButton');
  if (Number(currentProduct.stock) === 0) {
    button.textContent = 'Out of stock';
    button.disabled = true;
    return;
  }
  button.disabled = false;
  button.textContent = `Add to basket — ${formatPrice(currentProduct.price)}`;
}

function refreshFavButton() {
  const button = document.getElementById('favButton');
  button.textContent = favorited ? '♥' : '♡';
  button.classList.toggle('active', favorited);
}

async function toggleFavorite() {
  const customer = await fetchCurrentCustomer();
  if (!customer) {
    showToast('Sign in to keep favorites');
    return;
  }
  if (favorited) {
    await apiRequest('favorites.php?product_id=' + currentProduct.id, { method: 'DELETE' });
    favorited = false;
    showToast('Removed from favorites');
  } else {
    await apiRequest('favorites.php', { method: 'POST', body: { product_id: Number(currentProduct.id) } });
    favorited = true;
    showToast('Added to favorites');
  }
  refreshFavButton();
}

async function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const { product } = await apiRequest('products.php?id=' + encodeURIComponent(id));
  currentProduct = product;
  document.title = product.name + ' — azasweets';
  document.getElementById('productName').textContent = product.name;
  document.getElementById('productCategory').textContent = product.category;
  document.getElementById('productDescription').textContent = product.description;
  document.getElementById('productStock').textContent = 'In stock: ' + product.stock;
  document.getElementById('mainImage').src = product.image;
  document.getElementById('mainImage').alt = product.name;
  renderThumbs(product);
  refreshAddButton();
  document.querySelectorAll('.qty-btn').forEach(button => {
    button.addEventListener('click', () => {
      quantity = Math.min(Math.max(quantity + Number(button.dataset.delta), 1), Math.max(Number(product.stock), 1));
      document.getElementById('qtyValue').textContent = quantity;
    });
  });
  document.getElementById('addBasketButton').addEventListener('click', () => {
    addToBasket(Number(product.id), quantity);
    showToast(`Added ${quantity} × ${product.name} to the basket`);
  });
  document.getElementById('favButton').addEventListener('click', () => {
    toggleFavorite().catch(error => showToast(error.message));
  });
  try {
    const { favorites } = await apiRequest('favorites.php');
    favorited = favorites.some(item => Number(item.id) === Number(product.id));
    refreshFavButton();
  } catch (error) {
    favorited = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadProduct().catch(() => {
    document.getElementById('productLayout').innerHTML = '<p class="empty-note plaque">This sweet could not be found.</p>';
  });
});
