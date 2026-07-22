let adminOrders = [];
let adminSeals = [];

function sealStatusLabel(seal) {
  if (seal.current_delivery_id === null) {
    return seal.name + ' — resting';
  }
  return seal.name + ' — delivering order nº' + seal.current_delivery_id;
}

function orderControlsHtml(order) {
  const freeSeals = adminSeals.filter(seal => seal.current_delivery_id === null);
  const options = freeSeals.map(seal => `<option value="${seal.id}">${escapeHtml(seal.name)}</option>`).join('');
  const sealControl = order.arrived
    ? ''
    : `<select class="field-input seal-select" data-order="${order.id}"><option value="">Pick a seal</option>${options}</select>
       <button class="plaque control-btn" type="button" data-send="${order.id}">Send a seal</button>`;
  const shipControl = order.shipped
    ? ''
    : `<button class="plaque control-btn" type="button" data-ship="${order.id}">Mark shipped</button>`;
  const arriveControl = !order.arrived && order.shipped
    ? `<button class="plaque control-btn" type="button" data-arrive="${order.id}">Mark arrived</button>`
    : '';
  return sealControl + shipControl + arriveControl;
}

function renderAdminOrders() {
  const container = document.getElementById('adminOrders');
  if (adminOrders.length === 0) {
    container.innerHTML = '<p class="empty-note plaque">No orders yet.</p>';
    return;
  }
  container.innerHTML = adminOrders.map(order => `
    <div class="admin-order-row wood-slot">
      <span class="plaque order-tag">nº${order.id}</span>
      <div class="admin-order-info">
        <span class="order-line">${escapeHtml(order.username)} · ${formatPrice(order.total)} · ${escapeHtml(order.transaction_date)}</span>
        <span class="order-line">${escapeHtml(order.status)}${order.seal_name ? ' · with ' + escapeHtml(order.seal_name) : ''} · to ${escapeHtml(order.shipping_address)}</span>
      </div>
      <div class="admin-order-controls">${orderControlsHtml(order)}</div>
    </div>`).join('');
}

function renderSeals() {
  const list = document.getElementById('sealList');
  list.innerHTML = adminSeals.map(seal => `<span class="plaque seal-chip${seal.current_delivery_id === null ? '' : ' busy'}">${seal.image ? `<img class="seal-avatar" src="${escapeHtml(seal.image)}" alt="">` : ''}${escapeHtml(sealStatusLabel(seal))}</span>`).join('');
}

async function refreshAdminData() {
  const [ordersData, sealsData] = await Promise.all([
    apiRequest('admin/orders.php'),
    apiRequest('admin/seals.php')
  ]);
  adminOrders = ordersData.orders;
  adminSeals = sealsData.seals;
  renderAdminOrders();
  renderSeals();
}

async function handleOrderAction(action, orderId, sealId = null) {
  const body = { action, order_id: orderId };
  if (sealId !== null) {
    body.seal_id = sealId;
  }
  try {
    await apiRequest('admin/orders.php', { method: 'POST', body });
    await refreshAdminData();
  } catch (error) {
    showToast(error.message);
  }
}

function bindAdminEvents() {
  document.getElementById('adminOrders').addEventListener('click', event => {
    const ship = event.target.closest('[data-ship]');
    const arrive = event.target.closest('[data-arrive]');
    const send = event.target.closest('[data-send]');
    if (ship) {
      handleOrderAction('ship', Number(ship.dataset.ship));
    } else if (arrive) {
      handleOrderAction('arrive', Number(arrive.dataset.arrive));
    } else if (send) {
      const select = document.querySelector(`.seal-select[data-order="${send.dataset.send}"]`);
      if (!select.value) {
        showToast('Pick a seal first');
        return;
      }
      handleOrderAction('assign_seal', Number(send.dataset.send), Number(select.value));
    }
  });
  document.getElementById('productForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.target;
    try {
      await apiRequest('admin/products.php', { method: 'POST', body: new FormData(form) });
      form.reset();
      showToast('On the shelves — it now headlines the featured shelf');
    } catch (error) {
      showToast(error.message);
    }
  });
  document.getElementById('sealForm').addEventListener('submit', async event => {
    event.preventDefault();
    const input = document.getElementById('sealNameInput');
    const name = input.value.trim();
    if (name === '') {
      showToast('A seal needs a name');
      return;
    }
    try {
      await apiRequest('admin/seals.php', { method: 'POST', body: { name } });
      input.value = '';
      await refreshAdminData();
    } catch (error) {
      showToast(error.message);
    }
  });
}

async function loadAdmin() {
  const customer = await fetchCurrentCustomer();
  if (!customer || !customer.is_admin) {
    window.location.href = 'signin.html?next=admin.html';
    return;
  }
  bindAdminEvents();
  await refreshAdminData();
}

document.addEventListener('DOMContentLoaded', loadAdmin);
