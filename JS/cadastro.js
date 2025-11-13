document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.signup-form');
  if (!form) return;

  const msg = document.getElementById('message');
  const pwd = document.getElementById('password');
  const confirm = document.getElementById('confirm');
  const meter = document.getElementById('pwd-strength');
  const pwdText = document.getElementById('pwd-text');
  const submitBtn = document.getElementById('submitBtn');

  function setMessage(text, type = 'error') {
    if (!msg) return alert(text);
    msg.textContent = text;
    msg.className = `form-message ${type}`;
  }

  function scorePassword(p) {
    let score = 0;
    if (!p) return 0;
    if (p.length >= 8) score++;
    if (/[a-z]/.test(p)) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (p.length >= 12) score++;

    if (score <= 1) return 0;
    if (score === 2) return 1;
    if (score === 3) return 2;
    if (score === 4) return 3;
    return 4;
  }

  if (pwd && meter && pwdText) {
    pwd.addEventListener('input', () => {
      const v = pwd.value;
      const s = scorePassword(v);
      meter.value = s;
      const texts = ['Muito fraca', 'Fraca', 'Média', 'Boa', 'Muito boa'];
      pwdText.textContent = v ? texts[s] : '';
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setMessage('');

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = pwd.value;
    const conf = confirm.value;

    if (!name || !email || !password) {
      setMessage('Preencha todos os campos', 'error');
      return;
    }

    if (password !== conf) {
      setMessage('As senhas não conferem', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Cadastrando...';

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setMessage(data.message || 'Cadastro realizado. Sua conta está inativa até a equipe ativar.', 'success');
        setTimeout(() => (window.location.href = '/login'), 3000);
      } else {
        setMessage(data.message || 'Erro no cadastro', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Cadastrar';
      }
    } catch (err) {
      console.error('Register request failed', err);
      setMessage('Erro de conexão com o servidor', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Cadastrar';
    }
  });
});
