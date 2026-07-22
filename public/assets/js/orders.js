let myOrders = [];

function orderDateLine(order) {
  if (order.status === 'Arrived') {
    return 'Delivered ' + order.arriving_date;
  }
  return 'Expected: ' + (order.arriving_date || 'soon');
}

function renderOrders() {
  const grid = document.getElementById('ordersGrid');
  if (myOrders.length === 0) {
    grid.innerHTML = '<p class="empty-note plaque">No orders yet. The seals are waiting.</p>';
    return;
  }
  grid.innerHTML = myOrders.map(order => `
    <div class="order-card wood-slot">
      <span class="plaque order-number">Order nº${order.id}</span>
      <span class="order-line">${escapeHtml(orderDateLine(order))}</span>
      <span class="order-line">${escapeHtml(order.status)}</span>
      <button class="plaque order-arrow" type="button" data-order="${order.id}">→</button>
    </div>`).join('');
}

function openOrderDialog(order) {
  const dialog = document.getElementById('orderDialog');
  const itemsHtml = order.items.map(item => `
    <li class="order-item">
      <img src="${escapeHtml(item.image)}" alt="">
      <span>${escapeHtml(item.name)} × ${item.quantity}</span>
      <span>${formatPrice(item.price * item.quantity)}</span>
    </li>`).join('');
  const sealLine = order.seal_name
    ? `<p class="order-line order-seal-line">${order.seal_image ? `<img class="seal-avatar" src="${escapeHtml(order.seal_image)}" alt="">` : ''}Delivered by ${escapeHtml(order.seal_name)} the seal</p>`
    : '<p class="order-line">Waiting for a seal to be assigned</p>';
  dialog.innerHTML = `
    <h2 class="plaque section-title">Order nº${order.id}</h2>
    <ul class="order-items">${itemsHtml}</ul>
    <p class="order-line">Total : ${formatPrice(order.total)}</p>
    <p class="order-line">Ships to ${escapeHtml(order.shipping_address)}</p>
    <p class="order-line">${escapeHtml(order.status)} — ${escapeHtml(orderDateLine(order))}</p>
    ${sealLine}
    <div class="dialog-actions">
      <button class="plaque" type="button" data-close>Close</button>
    </div>`;
  document.getElementById('orderOverlay').classList.remove('hidden');
  dialog.querySelector('[data-close]').addEventListener('click', () => {
    document.getElementById('orderOverlay').classList.add('hidden');
  });
}

async function loadOrders() {
  try {
    const { orders } = await apiRequest('orders.php');
    myOrders = orders;
  } catch (error) {
    window.location.href = 'signin.html?next=orders.html';
    return;
  }
  renderOrders();
  document.getElementById('ordersGrid').addEventListener('click', event => {
    const arrow = event.target.closest('[data-order]');
    if (!arrow) {
      return;
    }
    const order = myOrders.find(entry => Number(entry.id) === Number(arrow.dataset.order));
    if (order) {
      openOrderDialog(order);
    }
  });
}

document.addEventListener('DOMContentLoaded', loadOrders);
