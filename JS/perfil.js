document.addEventListener('DOMContentLoaded', () => {
  const nameEl = document.getElementById('pf-name');
  const emailEl = document.getElementById('pf-email');
  const companyEl = document.getElementById('pf-company');
  const planEl = document.getElementById('pf-plan');
  const benefitsEl = document.getElementById('pf-benefits');
  const pwdMaskEl = document.getElementById('password-text');

  const alterarSenhaBtn = document.getElementById('password-btn');
  const changeModal = document.querySelector('.password-modal');
  const changeModalForm = document.querySelector('.modal-form');
  const modalMessage = document.getElementById('modal-message');
  const supportBtn = document.getElementById('support-btn');

  async function loadProfile(){
    try{
      const res = await fetch('/api/profile');
  const data = await res.json();
      if(!res.ok){
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        console.error('Erro ao carregar perfil', data);
        alert(data.message || 'Erro ao carregar perfil');
        return;
      }
  const u = data.user || {};
  const nome = u.nome || u.name || u.username || '-';
      nameEl.textContent = nome;
      emailEl.textContent = u.email || '-';
  companyEl.textContent = u.empresa || 'Sem empresa vinculada';
  planEl.textContent = u.plano ? u.plano.charAt(0).toUpperCase() + u.plano.slice(1) : 'Sem plano ativo';
      
      const benefitsMap = {
        basico: ['Acesso limitado', 'Relatórios básicos', 'Suporte por e-mail'],
        premium: ['Acesso completo', 'Relatórios avançados', 'Suporte prioritário', 'Exportação de dados'],
        empresa: ['Tudo do premium', 'Contas múltiplas', 'SLA dedicado', 'Integrações']
      };
      const planKey = (u.plano || '').toLowerCase();
      const benefits = benefitsMap[planKey] || [];
      benefitsEl.innerHTML = '';
      if (benefits.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Nenhum benefício listado';
        benefitsEl.appendChild(li);
      } else {
        benefits.forEach(b => {
          const li = document.createElement('li');
          li.textContent = b;
          benefitsEl.appendChild(li);
        });
      }
  if (pwdMaskEl) pwdMaskEl.textContent = '••••••••';
      
  const initialsEl = document.getElementById('pf-initials');
      if (initialsEl) {
        const parts = nome.trim().split(/\s+/).filter(Boolean);
        const initials = parts.length === 0 ? 'U' : (parts.length === 1 ? parts[0].charAt(0) : parts[0].charAt(0) + parts[parts.length-1].charAt(0));
        initialsEl.textContent = initials.toUpperCase();
      }
    }catch(err){
      console.error('Erro ao carregar perfil', err);
      alert('Erro ao carregar perfil');
    }
  }
  if (alterarSenhaBtn && changeModal) {
    alterarSenhaBtn.addEventListener('click', () => {
      changeModal.classList.add('active');
      changeModal.setAttribute('aria-hidden', 'false');
      const firstInput = document.getElementById('input-password');
      if (firstInput) firstInput.focus();
    });
    changeModal.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeModal();
      });
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && changeModal.getAttribute('aria-hidden') === 'false') {
        closeModal();
      }
    });
    function closeModal() {
      changeModal.classList.remove('active');
      changeModal.setAttribute('aria-hidden', 'true');
      if (modalMessage) modalMessage.textContent = '';
      const inputs = changeModal.querySelectorAll('input');
      inputs.forEach(i => i.value = '');
    }
    if (changeModalForm) {
      changeModalForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('input-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        if (!currentPassword || !newPassword || !confirmPassword) {
          if (modalMessage) {
            modalMessage.style.color = '#c0392b';
            modalMessage.textContent = 'Preencha todos os campos.';
          }
          return;
        }
        if (newPassword !== confirmPassword) {
          if (modalMessage) {
            modalMessage.style.color = '#c0392b';
            modalMessage.textContent = 'A nova senha e a confirmação não coincidem.';
          }
          return;
        }
        try{
          const res = await fetch('/api/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword })
          });
          const data = await res.json();
          if (res.ok && data.ok) {
            if (modalMessage) modalMessage.style.color = 'green';
            if (modalMessage) modalMessage.textContent = 'Senha alterada com sucesso.';
            setTimeout(() => closeModal(), 900);
          } else {
            if (modalMessage) modalMessage.style.color = '#c0392b';
            if (modalMessage) modalMessage.textContent = data.message || 'Falha ao alterar senha';
          }
        }catch(err){
          console.error('Erro ao alterar senha', err);
          if (modalMessage) modalMessage.textContent = 'Erro ao alterar senha';
        }
      });
    }
  }

  if (supportBtn) {
    supportBtn.addEventListener('click', () => {
      window.location.href = 'mailto:suporte@dions.com?subject=Suporte%20Dions';
    });
  }

  loadProfile();
});
