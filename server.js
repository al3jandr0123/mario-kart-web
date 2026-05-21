const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();

// ===== MIDDLEWARES =====
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: 'mariokart-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24 horas
}));

// ===== HELPERS =====
function leerUsuarios() {
  const datos = fs.readFileSync('./data/usuarios.json', 'utf-8');
  return JSON.parse(datos);
}

function guardarUsuarios(usuarios) {
  fs.writeFileSync('./data/usuarios.json', JSON.stringify(usuarios, null, 2));
}

// ===== RUTAS DE PÁGINAS =====
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html');
});

app.get('/jugadores', (req, res) => {
  res.sendFile(__dirname + '/views/jugadores.html');
});

app.get('/mapa', (req, res) => {
  res.sendFile(__dirname + '/views/mapa.html');
});

app.get('/canales', (req, res) => {
  res.sendFile(__dirname + '/views/canales.html');
});

app.get('/creditos', (req, res) => {
  res.sendFile(__dirname + '/views/creditos.html');
});

app.get('/sugerencias', (req, res) => {
  res.sendFile(__dirname + '/views/sugerencias.html');
});

// ===== API: REGISTRO =====
app.post('/api/registro', async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.json({ ok: false, mensaje: 'Rellena todos los campos.' });
  }

  if (password.length < 6) {
    return res.json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres.' });
  }

  const usuarios = leerUsuarios();
  const existe = usuarios.find(u => u.usuario === usuario);

  if (existe) {
    return res.json({ ok: false, mensaje: 'Ese nombre de usuario ya está en uso.' });
  }

  const hash = await bcrypt.hash(password, 10);
  usuarios.push({ usuario, password: hash });
  guardarUsuarios(usuarios);

  req.session.usuario = usuario;
  res.json({ ok: true, mensaje: '¡Cuenta creada correctamente!', usuario });
});

// ===== API: LOGIN =====
app.post('/api/login', async (req, res) => {
  const { usuario, password } = req.body;

  if (!usuario || !password) {
    return res.json({ ok: false, mensaje: 'Rellena todos los campos.' });
  }

  const usuarios = leerUsuarios();
  const encontrado = usuarios.find(u => u.usuario === usuario);

  if (!encontrado) {
    return res.json({ ok: false, mensaje: 'Usuario no encontrado.' });
  }

  const passwordCorrecta = await bcrypt.compare(password, encontrado.password);

  if (!passwordCorrecta) {
    return res.json({ ok: false, mensaje: 'Contraseña incorrecta.' });
  }

  req.session.usuario = usuario;
  res.json({ ok: true, mensaje: '¡Bienvenido!', usuario });
});

// ===== API: LOGOUT =====
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// ===== API: SESIÓN ACTIVA =====
app.get('/api/sesion', (req, res) => {
  if (req.session.usuario) {
    res.json({ logueado: true, usuario: req.session.usuario });
  } else {
    res.json({ logueado: false });
  }
});

// ===== SUGERENCIAS =====
app.get('/api/sugerencias', (req, res) => {
  const datos = fs.readFileSync('./data/sugerencias.json', 'utf-8');
  res.json(JSON.parse(datos));
});

app.post('/api/sugerencias', (req, res) => {
  if (!req.session.usuario) {
    return res.json({ ok: false, mensaje: 'Debes iniciar sesión para publicar.' });
  }

  const { link, descripcion } = req.body;

  if (!link || !descripcion) {
    return res.json({ ok: false, mensaje: 'Rellena todos los campos.' });
  }

  const datos = fs.readFileSync('./data/sugerencias.json', 'utf-8');
  const sugerencias = JSON.parse(datos);

  sugerencias.unshift({
    id: Date.now(),
    usuario: req.session.usuario,
    link,
    descripcion,
    fecha: new Date().toLocaleDateString('es-ES')
  });

  fs.writeFileSync('./data/sugerencias.json', JSON.stringify(sugerencias, null, 2));
  res.json({ ok: true });
});

// ===== PROXY JUGADORES =====
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

app.get('/api/jugador', async (req, res) => {
  const { name, game } = req.query;

  if (!name || !game) {
    return res.json({ ok: false, mensaje: 'Faltan parámetros.' });
  }

  try {
    const url = `https://mkw-lounge-overlay.vercel.app/api/player?name=${encodeURIComponent(name)}&game=${game}&season=2`;
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      return res.json({ ok: false, mensaje: 'Jugador no encontrado.' });
    }

    const datos = await respuesta.json();
    res.json({ ok: true, datos });

  } catch (error) {
    res.json({ ok: false, mensaje: 'Error al conectar con la API.' });
  }
});

// ===== MIDDLEWARE ADMIN =====
function soloAdmin(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ ok: false, mensaje: 'No autenticado.' });
  }
  const usuarios = leerUsuarios();
  const user = usuarios.find(u => u.usuario === req.session.usuario);
  if (!user || user.rol !== 'admin') {
    return res.status(403).json({ ok: false, mensaje: 'No tienes permisos.' });
  }
  next();
}

// ===== PÁGINA ADMIN =====
app.get('/admin', (req, res) => {
  res.sendFile(__dirname + '/views/admin.html');
});

// ===== API ADMIN: VER USUARIOS =====
app.get('/api/admin/usuarios', soloAdmin, (req, res) => {
  const usuarios = leerUsuarios();
  const lista = usuarios.map(u => ({ usuario: u.usuario, rol: u.rol || 'usuario' }));
  res.json(lista);
});

// ===== API ADMIN: BORRAR USUARIO =====
app.delete('/api/admin/usuarios/:nombre', soloAdmin, (req, res) => {
  const nombre = req.params.nombre;
  if (nombre === 'admin') {
    return res.json({ ok: false, mensaje: 'No puedes borrar al admin.' });
  }
  let usuarios = leerUsuarios();
  usuarios = usuarios.filter(u => u.usuario !== nombre);
  guardarUsuarios(usuarios);
  res.json({ ok: true });
});

// ===== API ADMIN: VER SUGERENCIAS =====
app.get('/api/admin/sugerencias', soloAdmin, (req, res) => {
  const datos = fs.readFileSync('./data/sugerencias.json', 'utf-8');
  res.json(JSON.parse(datos));
});

// ===== API ADMIN: BORRAR SUGERENCIA =====
app.delete('/api/admin/sugerencias/:id', soloAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  let sugerencias = JSON.parse(fs.readFileSync('./data/sugerencias.json', 'utf-8'));
  sugerencias = sugerencias.filter(s => s.id !== id);
  fs.writeFileSync('./data/sugerencias.json', JSON.stringify(sugerencias, null, 2));
  res.json({ ok: true });
});

// ===== API ADMIN: VER PISTAS =====
app.get('/api/admin/pistas', soloAdmin, (req, res) => {
  try {
    const datos = fs.readFileSync('./data/pistas.json', 'utf-8');
    res.json(JSON.parse(datos));
  } catch (e) {
    res.json([]);
  }
});

// ===== API ADMIN: ACTUALIZAR VÍDEO PISTA =====
app.post('/api/admin/pistas', soloAdmin, (req, res) => {
  try {
    const { nombre, videoId } = req.body;
    let pistas = [];
    try {
      pistas = JSON.parse(fs.readFileSync('./data/pistas.json', 'utf-8'));
    } catch (e) {
      pistas = [];
    }
    const index = pistas.findIndex(p => p.nombre === nombre);
    if (index !== -1) {
      pistas[index].videoId = videoId;
    } else {
      pistas.push({ nombre, videoId });
    }
    fs.writeFileSync('./data/pistas.json', JSON.stringify(pistas, null, 2));
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ ok: false, mensaje: e.message });
  }
});

// ===== API ADMIN: VER CANALES =====
app.get('/api/admin/canales', soloAdmin, (req, res) => {
  try {
    const datos = fs.readFileSync('./data/canales.json', 'utf-8');
    res.json(JSON.parse(datos));
  } catch (e) {
    res.json([]);
  }
});

// ===== API ADMIN: AÑADIR CANAL =====
app.post('/api/admin/canales', soloAdmin, (req, res) => {
  const { nombre, url, tipo } = req.body;
  const canales = JSON.parse(fs.readFileSync('./data/canales.json', 'utf-8'));
  canales.push({ id: Date.now(), nombre, url, tipo });
  fs.writeFileSync('./data/canales.json', JSON.stringify(canales, null, 2));
  res.json({ ok: true });
});

// ===== API ADMIN: BORRAR CANAL =====
app.delete('/api/admin/canales/:id', soloAdmin, (req, res) => {
  const id = parseInt(req.params.id);
  let canales = JSON.parse(fs.readFileSync('./data/canales.json', 'utf-8'));
  canales = canales.filter(c => c.id !== id);
  fs.writeFileSync('./data/canales.json', JSON.stringify(canales, null, 2));
  res.json({ ok: true });
});
// ===== API PISTAS PÚBLICA =====
app.get('/api/pistas', (req, res) => {
  try {
    const datos = fs.readFileSync('./data/pistas.json', 'utf-8');
    res.json(JSON.parse(datos));
  } catch (e) {
    res.json([]);
  }
});

// ===== ARRANCAR SERVIDOR =====
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('Servidor en http://localhost:' + PORT);
});