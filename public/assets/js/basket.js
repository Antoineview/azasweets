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

const SEAL_IMAGE_COUNT = 17;

async function launchSealDelivery(sourceImg) {
  const basketButton = document.querySelector('.site-header .icon-button[href="basket.html"]');
  if (!basketButton || !sourceImg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  const productRect = sourceImg.getBoundingClientRect();
  const basketRect = basketButton.getBoundingClientRect();
  const sealWidth = Math.min(150, Math.max(110, productRect.width));
  const sealHeight = sealWidth * 0.62;
  const sealX = Math.min(Math.max(productRect.left + productRect.width / 2 - sealWidth / 2, 8), window.innerWidth - sealWidth - 8);
  const sealY = Math.min(productRect.bottom - sealHeight * 0.35, window.innerHeight - sealHeight - 8);
  const seal = document.createElement('img');
  seal.src = 'assets/img/seals/seal_' + (1 + Math.floor(Math.random() * SEAL_IMAGE_COUNT)) + '.png';
  seal.className = 'seal-courier';
  seal.style.width = sealWidth + 'px';
  seal.style.left = sealX + 'px';
  seal.style.top = sealY + 'px';
  const cargoWidth = Math.min(84, productRect.width);
  const cargoHeight = productRect.height * (cargoWidth / productRect.width);
  const cargo = sourceImg.cloneNode();
  cargo.className = 'seal-cargo';
  cargo.style.width = cargoWidth + 'px';
  cargo.style.left = productRect.left + (productRect.width - cargoWidth) / 2 + 'px';
  cargo.style.top = productRect.top + 'px';
  document.body.append(seal, cargo);
  const riseDistance = window.innerHeight - sealY + 40;
  await seal.animate(
    [
      { transform: 'translateY(' + riseDistance + 'px) rotate(-6deg)' },
      { transform: 'translateY(0) rotate(2deg)' }
    ],
    { duration: 520, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.15)', fill: 'forwards' }
  ).finished;
  const carryX = sealX + sealWidth / 2 - cargoWidth / 2;
  const carryY = sealY - cargoHeight + 18;
  await cargo.animate(
    [
      { left: cargo.style.left, top: cargo.style.top },
      { left: carryX + 'px', top: carryY + 'px' }
    ],
    { duration: 220, easing: 'ease-out', fill: 'forwards' }
  ).finished;
  const targetX = basketRect.left + basketRect.width / 2;
  const targetY = basketRect.top + basketRect.height / 2;
  const sealDx = targetX - (sealX + sealWidth / 2);
  const sealDy = targetY - (sealY + sealHeight / 2);
  const travel = { duration: 950, easing: 'cubic-bezier(0.45, 0.05, 0.35, 1)', fill: 'forwards' };
  const sealTrip = seal.animate(
    [
      { transform: 'translate(0, 0) rotate(2deg) scale(1)' },
      { transform: 'translate(' + sealDx * 0.5 + 'px, ' + (sealDy * 0.5 - 130) + 'px) rotate(-12deg) scale(0.8)', offset: 0.55 },
      { transform: 'translate(' + sealDx + 'px, ' + sealDy + 'px) rotate(4deg) scale(0.42)' }
    ],
    travel
  );
  const cargoTrip = cargo.animate(
    [
      { transform: 'translate(0, 0) scale(1)' },
      { transform: 'translate(' + sealDx * 0.5 + 'px, ' + (sealDy * 0.5 - 130) + 'px) scale(0.75)', offset: 0.55 },
      { transform: 'translate(' + sealDx + 'px, ' + sealDy + 'px) scale(0.3)' }
    ],
    travel
  );
  await Promise.all([sealTrip.finished, cargoTrip.finished]);
  cargo.animate(
    [
      { opacity: 1 },
      { opacity: 0 }
    ],
    { duration: 180, fill: 'forwards' }
  );
  basketButton.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.18)' },
      { transform: 'scale(1)' }
    ],
    { duration: 320, easing: 'ease-out' }
  );
  await seal.animate(
    [
      { transform: 'translate(' + sealDx + 'px, ' + sealDy + 'px) rotate(4deg) scale(0.42)', opacity: 1 },
      { transform: 'translate(' + sealDx + 'px, ' + (sealDy + 260) + 'px) rotate(18deg) scale(0.42)', opacity: 0 }
    ],
    { duration: 420, easing: 'ease-in', fill: 'forwards' }
  ).finished;
  seal.remove();
  cargo.remove();
}

function quickAddToBasket(productId, sourceImg, stock) {
  if (stock === 0) {
    showToast('Out of stock');
    return;
  }
  addToBasket(productId, 1);
  launchSealDelivery(sourceImg);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) {
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  const holder = button.closest('.shelf-item, .kallax-cell, .basket-card');
  const image = holder ? holder.querySelector('img') : null;
  quickAddToBasket(Number(button.dataset.add), image, Number(button.dataset.stock));
});
