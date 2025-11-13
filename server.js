require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db/connection');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/JS', express.static(path.join(__dirname, 'JS')));
app.use('/server', express.static(path.join(__dirname, 'server')));

const sendView = (fileName) => (req, res) => {
	res.sendFile(path.join(__dirname, 'view', fileName));
};

app.get('/', sendView('index.html'));
app.get('/index', sendView('index.html'));
app.get('/login', sendView('login.html'));
app.get('/main', sendView('main.html'));
app.get('/bi', sendView('bi.html'));
app.get('/grafico', sendView('grafico.html'));
app.get('/perfil', sendView('perfil.html'));
app.get('/signup', (req, res) => res.redirect(301, '/cadastro'));
app.get('/cadastro', sendView('cadastro.html'));

app.get('/api/ping', async (req, res) => {
	try {
		const [rows] = await db.query('SELECT 1+1 AS result');
		return res.json({ ok: true, result: rows[0].result });
	} catch (err) {
		console.error('Erro ao testar conexão com o DB:', err);
		return res.status(500).json({ ok: false, error: 'Erro no banco de dados' });
	}
});

app.post('/api/login', async (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) {
		return res.status(400).json({ ok: false, message: 'Email e senha são obrigatórios' });
	}
	try {
		const [rows] = await db.query('SELECT id, senha, nome, status_cadastro FROM usuario WHERE email = ?', [email]);
		if (!rows || rows.length === 0) {
			return res.status(401).json({ ok: false, message: 'Credenciais inválidas' });
		}
		const user = rows[0];
		if (!user.senha || !verifyPassword(user.senha, password)) {
			return res.status(401).json({ ok: false, message: 'Credenciais inválidas' });
		}
		if (user.status_cadastro && user.status_cadastro !== 'ativo') {
			return res.status(403).json({ ok: false, message: 'Conta não ativada' });
		}

		res.cookie('userId', String(user.id), { httpOnly: true, sameSite: 'lax' });
		return res.json({ ok: true, message: 'Autenticado', user: { id: user.id, nome: user.nome, email } });
	} catch (err) {
		console.error('Erro no login:', err);
		return res.status(500).json({ ok: false, message: 'Erro no servidor' });
	}
});

function parseCookies(req) {
	const header = req.headers.cookie;
	const map = {};
	if (!header) return map;
	header.split(';').forEach(cookie => {
		const parts = cookie.split('=');
		const key = parts.shift().trim();
		const val = parts.join('=').trim();
		try { map[key] = decodeURIComponent(val); } catch(e){ map[key]=val; }
	});
	return map;
}

app.get('/api/profile', async (req, res) => {
	try {
		const cookies = parseCookies(req);
		const userId = cookies.userId;
		if (!userId) return res.status(401).json({ ok: false, message: 'Não autenticado' });
		const [rows] = await db.query(
			'SELECT u.id, u.email, u.nome, u.id_empresa, u.data_criacao, u.status_cadastro, e.nome_fantasia AS empresa_nome, e.plano FROM usuario u LEFT JOIN empresa e ON u.id_empresa = e.id WHERE u.id = ?',
			[userId]
		);
		if (!rows || rows.length === 0) return res.status(404).json({ ok: false, message: 'Usuário não encontrado' });
		const u = rows[0];
		return res.json({ ok: true, user: {
			id: u.id,
			nome: u.nome,
			email: u.email,
			data_criacao: u.data_criacao,
			status: u.status_cadastro,
			empresa: u.empresa_nome || null,
			plano: u.plano || null
		}});
	} catch (err) {
		console.error('Erro ao obter perfil:', err);
		return res.status(500).json({ ok: false, message: 'Erro ao obter perfil' });
	}
});

app.post('/api/change-password', async (req, res) => {
	try {
		const cookies = parseCookies(req);
		const userId = cookies.userId;
		if (!userId) return res.status(401).json({ ok: false, message: 'Não autenticado' });
		const { currentPassword, newPassword } = req.body;
		if (!currentPassword || !newPassword) return res.status(400).json({ ok: false, message: 'Senhas devem ser enviadas' });
		const [rows] = await db.query('SELECT senha FROM usuario WHERE id = ?', [userId]);
		if (!rows || rows.length === 0) return res.status(404).json({ ok: false, message: 'Usuário não encontrado' });
		const stored = rows[0].senha;
		if (!verifyPassword(stored, currentPassword)) return res.status(401).json({ ok: false, message: 'Senha atual incorreta' });
		const hashed = hashPassword(newPassword);
		await db.query('UPDATE usuario SET senha = ? WHERE id = ?', [hashed, userId]);
		return res.json({ ok: true, message: 'Senha alterada com sucesso' });
	} catch (err) {
		console.error('Erro ao alterar senha:', err);
		return res.status(500).json({ ok: false, message: 'Erro ao alterar senha' });
	}
});

app.post('/api/logout', (req, res) => {
	res.clearCookie('userId');
	return res.json({ ok: true });
});

const crypto = require('crypto');

function hashPassword(password) {
	const salt = crypto.randomBytes(16).toString('hex');
	const derived = crypto.scryptSync(password, salt, 64).toString('hex');
	return `${salt}:${derived}`;
}

function verifyPassword(stored, passwordAttempt) {
	const [salt, key] = stored.split(':');
	const derived = crypto.scryptSync(passwordAttempt, salt, 64).toString('hex');
	return crypto.timingSafeEqual(Buffer.from(key, 'hex'), Buffer.from(derived, 'hex'));
}

app.post('/api/register', async (req, res) => {
	const { name, email, password } = req.body;
	if (!email || !password || !name) return res.status(400).json({ ok: false, message: 'nome, email e senha são obrigatórios' });
	try {
		const [rows] = await db.query('SELECT id FROM usuario WHERE email = ?', [email]);
		if (rows.length > 0) {
			return res.status(409).json({ ok: false, message: 'Email já cadastrado' });
		}

		const hashed = hashPassword(password);
		const keySenha = Math.floor(Math.random() * 900000) + 100000;

		await db.query(
			'INSERT INTO usuario (email, senha, nome, id_empresa, key_senha, data_criacao, status_cadastro) VALUES (?, ?, ?, NULL, ?, CURDATE(), ?)',
			[email, hashed, name, keySenha, 'inativo']
		);

		return res.json({ ok: true, message: 'Usuário cadastrado (status: inativo)' });
	} catch (err) {
		console.error('Erro no cadastro:', err);
		if (err && err.code === 'ER_DUP_ENTRY') {
			return res.status(409).json({ ok: false, message: 'Email já cadastrado' });
		}
		return res.status(500).json({ ok: false, message: 'Erro ao cadastrar usuário' });
	}
});



app.use((req, res) => res.status(404).send('Não encontrado'));

app.listen(PORT, () => {
	console.log(`Servidor iniciado em http://localhost:${PORT}`);
});
