document.addEventListener('DOMContentLoaded', () => {
	const toggles = Array.from(document.querySelectorAll('#menuToggle, .menu'));
	const sidebar = document.getElementById('sidebar');
	const overlay = document.getElementById('sidebar-overlay');
	const closeBtn = document.getElementById('close-btn');
	const logoutBtn = document.getElementById('logoutBtn');

	if (!sidebar) return;

	const navList = sidebar.querySelector('nav ul');
	if (navList && navList.children.length === 0) {
		const pages = [
			{ href: '/main', label: 'Principal' },
			{ href: '/bi', label: 'BI' },
			{ href: '/grafico', label: 'Gráficos' },
			{ href: '/perfil', label: 'Perfil' }
		];
		pages.forEach(p => {
			const li = document.createElement('li');
			const a = document.createElement('a');
			a.href = p.href;
			a.textContent = p.label;
			li.appendChild(a);
			navList.appendChild(li);
		});
	}

	function markActiveLink(){
		const links = sidebar.querySelectorAll('nav a');
		const currentPath = window.location.pathname.replace(/\/$/, '') || '/';
		links.forEach(a => {
			try{
				const linkPath = new URL(a.href, window.location.origin).pathname.replace(/\/$/, '') || '/';
				if(linkPath === currentPath){
					a.classList.add('active');
					a.setAttribute('aria-current','page');
				} else {
					a.classList.remove('active');
					a.removeAttribute('aria-current');
				}
			}catch(e){}
		});
	}

	markActiveLink();

	function openSidebar() {
		sidebar.classList.add('open');
		if (overlay) overlay.classList.add('visible');
		sidebar.setAttribute('aria-hidden', 'false');
		if (overlay) overlay.setAttribute('aria-hidden', 'false');
	}

	function closeSidebar() {
		sidebar.classList.remove('open');
		if (overlay) overlay.classList.remove('visible');
		sidebar.setAttribute('aria-hidden', 'true');
		if (overlay) overlay.setAttribute('aria-hidden', 'true');
	}

	toggles.forEach(t => t.addEventListener('click', (e) => {
		e.preventDefault();
		openSidebar();
	}));

	if (overlay) overlay.addEventListener('click', closeSidebar);
	if (closeBtn) closeBtn.addEventListener('click', closeSidebar);

	if (logoutBtn) logoutBtn.addEventListener('click', () => {
		try { localStorage.clear(); sessionStorage.clear(); } catch (err) {}
		window.location.href = '/login';
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape') closeSidebar();
	});
});
