document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('authForm');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await apiRequest('auth.php', {
        method: 'POST',
        body: { action: form.dataset.mode, username, password }
      });
      resetCurrentCustomer();
      const next = new URLSearchParams(window.location.search).get('next');
      window.location.href = next || 'index.html';
    } catch (error) {
      showToast(error.message);
      button.disabled = false;
    }
  });
});
