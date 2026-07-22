let favoriteProducts = [];

function renderFavorites() {
  const grid = document.getElementById('favoritesGrid');
  if (favoriteProducts.length === 0) {
    grid.innerHTML = '<p class="empty-note plaque">No favorites yet. Go find a sweet you love.</p>';
    return;
  }
  grid.innerHTML = favoriteProducts.map(product => `
    <div class="basket-card wood-slot">
      <button class="remove-btn" type="button" data-remove="${product.id}">×</button>
      <a href="product.html?id=${product.id}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}"></a>
      <button class="quick-add" type="button" data-add="${product.id}" data-stock="${product.stock}" aria-label="Add ${escapeHtml(product.name)} to basket">+</button>
      <span class="card-name">${escapeHtml(product.name)}</span>
      <span class="card-price">${formatPrice(product.price)}</span>
    </div>`).join('');
}

async function loadFavorites() {
  try {
    const { favorites } = await apiRequest('favorites.php');
    favoriteProducts = favorites;
  } catch (error) {
    window.location.href = 'signin.html?next=favorites.html';
    return;
  }
  renderFavorites();
  const grid = document.getElementById('favoritesGrid');
  grid.addEventListener('click', async event => {
    const remove = event.target.closest('[data-remove]');
    if (!remove) {
      return;
    }
    const id = Number(remove.dataset.remove);
    await apiRequest('favorites.php?product_id=' + id, { method: 'DELETE' });
    favoriteProducts = favoriteProducts.filter(product => Number(product.id) !== id);
    renderFavorites();
  });
  document.getElementById('editFavorites').addEventListener('click', event => {
    const editing = grid.classList.toggle('editing');
    event.target.textContent = editing ? 'done' : 'edit favorites';
  });
}

document.addEventListener('DOMContentLoaded', loadFavorites);
