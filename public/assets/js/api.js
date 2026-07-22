const THEME_KEY = 'azasweets_theme';

function siteTheme() {
  return localStorage.getItem(THEME_KEY) === 'kallax' ? 'kallax' : 'wood';
}

function applySiteTheme() {
  document.documentElement.dataset.theme = siteTheme();
}

function setSiteTheme(theme) {
  localStorage.setItem(THEME_KEY, theme);
  applySiteTheme();
  window.dispatchEvent(new CustomEvent('azasweets-theme'));
}

applySiteTheme();

async function apiRequest(path, options = {}) {
  const settings = { method: options.method || 'GET' };
  if (options.body instanceof FormData) {
    settings.body = options.body;
  } else if (options.body !== undefined) {
    settings.headers = { 'Content-Type': 'application/json' };
    settings.body = JSON.stringify(options.body);
  }
  const response = await fetch('api/' + path, settings);
  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }
  if (!response.ok) {
    const failure = new Error(data.error || 'Something went wrong');
    failure.status = response.status;
    throw failure;
  }
  return data;
}

function formatPrice(value) {
  return Number(value).toLocaleString('en-US') + ' ¥';
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

let toastTimer = null;

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast plaque';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
}
