const BASKET_KEY = 'azasweets_basket';

function getBasket() {
  try {
    const items = JSON.parse(localStorage.getItem(BASKET_KEY));
    return Array.isArray(items) ? items : [];
  } catch (error) {
    return [];
  }
}

function saveBasket(items) {
  localStorage.setItem(BASKET_KEY, JSON.stringify(items));
  updateBasketBadge();
}

function addToBasket(productId, quantity = 1) {
  const items = getBasket();
  const existing = items.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += quantity;
  } else {
    items.push({ productId, quantity });
  }
  saveBasket(items);
}

function setBasketQuantity(productId, quantity) {
  let items = getBasket();
  if (quantity <= 0) {
    items = items.filter(item => item.productId !== productId);
  } else {
    const existing = items.find(item => item.productId === productId);
    if (existing) {
      existing.quantity = quantity;
    } else {
      items.push({ productId, quantity });
    }
  }
  saveBasket(items);
}

function removeFromBasket(productId) {
  saveBasket(getBasket().filter(item => item.productId !== productId));
}

function clearBasket() {
  localStorage.removeItem(BASKET_KEY);
  updateBasketBadge();
}

function basketCount() {
  return getBasket().reduce((sum, item) => sum + item.quantity, 0);
}

function updateBasketBadge() {
  const badge = document.querySelector('.basket-badge');
  if (!badge) {
    return;
  }
  const count = basketCount();
  badge.textContent = count;
  badge.classList.toggle('hidden', count === 0);
}
