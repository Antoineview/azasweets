let productIndex = new Map();

const BASKET_SLOTS = [
  { x: 50, y: 46, rot: 0 },
  { x: 34, y: 40, rot: -10 },
  { x: 66, y: 40, rot: 8 },
  { x: 42, y: 63, rot: 6 },
  { x: 61, y: 61, rot: -7 },
  { x: 26, y: 56, rot: 12 },
  { x: 74, y: 56, rot: -12 },
  { x: 50, y: 27, rot: 4 },
  { x: 36, y: 73, rot: -5 },
  { x: 65, y: 75, rot: 10 },
  { x: 25, y: 37, rot: -13 },
  { x: 75, y: 37, rot: 13 }
];

function basketTotalValue() {
  return getBasket().reduce((sum, item) => {
    const product = productIndex.get(item.productId);
    return product ? sum + product.price * item.quantity : sum;
  }, 0);
}

function renderBasket() {
  const container = document.getElementById('basketItems');
  const items = getBasket().filter(item => productIndex.has(item.productId));
  container.innerHTML = items.slice(0, BASKET_SLOTS.length).map((item, index) => {
    const product = productIndex.get(item.productId);
    const slot = BASKET_SLOTS[index];
    return `<button class="basket-item" type="button" data-item="${product.id}" style="left:${slot.x}%;top:${slot.y}%;--rot:${slot.rot}deg" aria-label="${escapeHtml(product.name)}">
      <img src="${escapeHtml(product.image)}" alt="">
      <span class="qty-badge">${item.quantity}</span>
    </button>`;
  }).join('');
  document.getElementById('emptyNote').classList.toggle('hidden', items.length !== 0);
  document.getElementById('basketTotal').textContent = 'Total : ' + formatPrice(basketTotalValue());
  document.getElementById('payButton').disabled = items.length === 0;
}

function closeItemDialog() {
  document.getElementById('itemOverlay').classList.add('hidden');
}

function refreshItemDialog(productId) {
  const product = productIndex.get(productId);
  const entry = getBasket().find(item => item.productId === productId);
  if (!product || !entry) {
    closeItemDialog();
    return;
  }
  const dialog = document.getElementById('itemDialog');
  dialog.innerHTML = `
    <div class="item-dialog-row">
      <img src="${escapeHtml(product.image)}" alt="">
      <h2 class="plaque section-title">${escapeHtml(product.name)}</h2>
    </div>
    <p class="order-line">${formatPrice(product.price)} each — ${formatPrice(product.price * entry.quantity)} in the basket</p>
    <div class="item-dialog-qty">
      <button class="qty-btn" type="button" data-minus>−</button>
      <span>${entry.quantity}</span>
      <button class="qty-btn" type="button" data-plus>+</button>
    </div>
    <div class="dialog-actions">
      <button class="plaque" type="button" data-remove>Remove</button>
      <button class="btn-blue" type="button" data-done>Done</button>
    </div>`;
  dialog.querySelector('[data-minus]').addEventListener('click', () => {
    setBasketQuantity(productId, entry.quantity - 1);
    renderBasket();
    refreshItemDialog(productId);
  });
  dialog.querySelector('[data-plus]').addEventListener('click', () => {
    if (entry.quantity + 1 > Number(product.stock)) {
      showToast('Only ' + product.stock + ' in stock');
      return;
    }
    setBasketQuantity(productId, entry.quantity + 1);
    renderBasket();
    refreshItemDialog(productId);
  });
  dialog.querySelector('[data-remove]').addEventListener('click', () => {
    removeFromBasket(productId);
    renderBasket();
    closeItemDialog();
  });
  dialog.querySelector('[data-done]').addEventListener('click', closeItemDialog);
}

function openItemDialog(productId) {
  refreshItemDialog(productId);
  document.getElementById('itemOverlay').classList.remove('hidden');
}

function showConfirmation(orderId) {
  const area = document.querySelector('.basket-area');
  area.innerHTML = `<div class="order-confirmation">
    <img class="confirmation-seal" src="assets/img/icons/seal.svg" alt="">
    <h2 class="plaque section-title">Thank you!</h2>
    <p class="confirmation-text">Order nº${orderId} is being prepared. A seal will be on its way shortly.</p>
    <a class="btn-blue" href="orders.html">See my orders →</a>
  </div>`;
}

async function startCheckout() {
  const customer = await fetchCurrentCustomer();
  if (!customer) {
    showToast('Sign in to pay for your basket');
    setTimeout(() => { window.location.href = 'signin.html?next=basket.html'; }, 1200);
    return;
  }
  document.getElementById('shippingAddress').value = customer.address || '';
  document.getElementById('checkoutOverlay').classList.remove('hidden');
}

async function confirmCheckout() {
  const address = document.getElementById('shippingAddress').value.trim();
  if (address === '') {
    showToast('A shipping address is required');
    return;
  }
  const payload = {
    items: getBasket().map(item => ({ productId: item.productId, quantity: item.quantity })),
    shipping_address: address
  };
  const button = document.getElementById('confirmCheckout');
  button.disabled = true;
  try {
    const { order_id } = await apiRequest('checkout.php', { method: 'POST', body: payload });
    clearBasket();
    document.getElementById('checkoutOverlay').classList.add('hidden');
    showConfirmation(order_id);
  } catch (error) {
    showToast(error.message);
  } finally {
    button.disabled = false;
  }
}

function refreshBasketShell() {
  const shell = document.querySelector('.basket-shell');
  if (shell) {
    shell.src = siteTheme() === 'kallax' ? 'assets/img/frakta-top.svg' : 'assets/img/basket-top.svg';
  }
}

async function loadBasketPage() {
  const { products } = await apiRequest('products.php');
  productIndex = new Map(products.map(product => [Number(product.id), { ...product, price: Number(product.price) }]));
  refreshBasketShell();
  window.addEventListener('azasweets-theme', refreshBasketShell);
  renderBasket();
  document.getElementById('basketItems').addEventListener('click', event => {
    const item = event.target.closest('[data-item]');
    if (item) {
      openItemDialog(Number(item.dataset.item));
    }
  });
  document.getElementById('itemOverlay').addEventListener('click', event => {
    if (event.target === event.currentTarget) {
      closeItemDialog();
    }
  });
  document.getElementById('payButton').addEventListener('click', () => {
    startCheckout().catch(error => showToast(error.message));
  });
  document.getElementById('cancelCheckout').addEventListener('click', () => {
    document.getElementById('checkoutOverlay').classList.add('hidden');
  });
  document.getElementById('confirmCheckout').addEventListener('click', confirmCheckout);
}

document.addEventListener('DOMContentLoaded', loadBasketPage);
