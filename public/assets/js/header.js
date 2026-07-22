let customerPromise = null;

function fetchCurrentCustomer() {
  if (!customerPromise) {
    customerPromise = apiRequest('auth.php').then(data => data.customer).catch(() => null);
  }
  return customerPromise;
}

function resetCurrentCustomer() {
  customerPromise = null;
}

function refreshThemeToggle() {
  const theme = siteTheme();
  document.querySelectorAll('[data-theme-option]').forEach(button => {
    const active = button.dataset.themeOption === theme;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active);
  });
}

function buildHeader() {
  const header = document.querySelector('.site-header');
  if (!header) {
    return;
  }
  const active = header.dataset.active || '';
  const accountPages = ['signin', 'signup', 'favorites', 'orders', 'admin'];
  header.innerHTML = `
    <div class="logo-bar">
      <a class="logo-link" href="index.html"><span>azasweets</span></a>
      <div class="mode-toggle" role="group" aria-label="Shop style">
        <button class="mode-option" type="button" data-theme-option="wood">Wood</button>
        <button class="mode-option mode-option-kallax" type="button" data-theme-option="kallax">KALLAX</button>
      </div>
    </div>
    <div class="header-slot${active === 'basket' ? ' active' : ''}">
      <a class="icon-button" href="basket.html" aria-label="Basket">
        <img src="assets/img/icons/basket.svg" alt="">
      </a>
      <span class="basket-badge hidden"></span>
    </div>
    <div class="header-slot account-slot${accountPages.includes(active) ? ' active' : ''}">
      <button class="icon-button" type="button" aria-label="Account">
        <img src="assets/img/icons/account.svg" alt="">
      </button>
      <nav class="account-menu wood-panel hidden"></nav>
    </div>`;
  header.querySelectorAll('[data-theme-option]').forEach(button => {
    button.addEventListener('click', () => setSiteTheme(button.dataset.themeOption));
  });
  refreshThemeToggle();
  window.addEventListener('azasweets-theme', refreshThemeToggle);
  const accountButton = header.querySelector('.account-slot .icon-button');
  const menu = header.querySelector('.account-menu');
  accountButton.addEventListener('click', async event => {
    event.stopPropagation();
    if (!menu.classList.contains('hidden')) {
      menu.classList.add('hidden');
      return;
    }
    await populateAccountMenu(menu);
    menu.classList.remove('hidden');
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) {
      menu.classList.add('hidden');
    }
  });
  updateBasketBadge();
}

async function populateAccountMenu(menu) {
  const customer = await fetchCurrentCustomer();
  if (!customer) {
    menu.innerHTML = `
      <a class="plaque" href="signup.html">Sign Up</a>
      <a class="plaque" href="signin.html">Sign In</a>`;
    return;
  }
  const adminLink = customer.is_admin ? '<a class="plaque" href="admin.html">Dashboard</a>' : '';
  menu.innerHTML = `
    <a class="plaque" href="favorites.html">My favorites</a>
    <a class="plaque" href="orders.html">My orders</a>
    ${adminLink}
    <button class="plaque" type="button" data-signout>Sign out</button>`;
  menu.querySelector('[data-signout]').addEventListener('click', async () => {
    await apiRequest('auth.php', { method: 'POST', body: { action: 'logout' } });
    resetCurrentCustomer();
    window.location.href = 'index.html';
  });
}

document.addEventListener('DOMContentLoaded', buildHeader);
