document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.login-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('password').value;

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: senha })
      });

      const data = await res.json();
      if (res.ok && data.ok) {
        window.location.href = '/main';
      } else {
        alert(data.message || data.error || 'Falha no login');
      }
    } catch (err) {
      console.error('Requisição de login falhou', err);
      alert('Erro de conexão com o servidor');
    }
  });
});
