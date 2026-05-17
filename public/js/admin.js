// ===== PISTAS =====
const nombresPistas = [
  "Castillo de Bowser", "Caverna Ósea", "Aloea Arbórea", "Cine Boo",
  "Mirador Estelar", "Cielos Helados", "Circuito Mario", "Fortaleza Aérea",
  "Fábrica de Toad", "Gruta Diente de León", "DK Alpino", "Estadio Wario",
  "Pradera Mu-Mu", "Cascadas Cheep Cheep", "Galeón de Wario", "Bazar Shy Guy",
  "Monte Chocolate", "Estadio Peach", "Ciudad Salina", "Circuito Mario Bros.",
  "Desierto Sol-Sol", "Ciudad Corona", "Sabana Salpicante", "Playa Peach",
  "Cañón Ferroviario", "Puerto Espacial OK", "Playa Koopa",
  "Templo del Bloque ?", "Jungla Dino Dino"
];

// ===== COMPROBAR SESIÓN =====
async function comprobarSesion() {
  const res = await fetch('/api/sesion');
  const datos = await res.json();

  if (!datos.logueado) {
    window.location.href = '/';
    return;
  }

  // Comprobar si es admin
  const resUsuarios = await fetch('/api/admin/usuarios');
  if (resUsuarios.status === 403 || resUsuarios.status === 401) {
    document.getElementById('zona-denegada').style.display = 'block';
    return;
  }

  document.getElementById('zona-admin').style.display = 'block';
  document.getElementById('nombre-usuario').textContent = datos.usuario;
  cargarTodo();
}

function cargarTodo() {
  cargarSugerencias();
  cargarUsuarios();
  cargarCanales();
  cargarPistas();
}

// ===== TABS =====
function mostrarTab(nombre) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('activo'));
  document.querySelectorAll('.tab-contenido').forEach(t => t.classList.remove('activo'));
  document.getElementById('tab-' + nombre).classList.add('activo');
  event.target.classList.add('activo');
}

// ===== SUGERENCIAS =====
async function cargarSugerencias() {
  const res = await fetch('/api/admin/sugerencias');
  const sugerencias = await res.json();
  const lista = document.getElementById('lista-sugerencias-admin');

  if (sugerencias.length === 0) {
    lista.innerHTML = '<p class="vacio">No hay sugerencias todavía.</p>';
    return;
  }

  lista.innerHTML = sugerencias.map(s => `
    <div class="card-admin">
      <div class="card-admin-info">
        <div class="usuario">@${s.usuario} · ${s.fecha}</div>
        <div class="descripcion">${s.descripcion}</div>
        <a href="${s.link}" target="_blank" class="link">${s.link}</a>
      </div>
      <button class="btn-borrar" onclick="borrarSugerencia(${s.id})">Borrar</button>
    </div>
  `).join('');
}

async function borrarSugerencia(id) {
  await fetch('/api/admin/sugerencias/' + id, { method: 'DELETE' });
  cargarSugerencias();
}

// ===== USUARIOS =====
async function cargarUsuarios() {
  const res = await fetch('/api/admin/usuarios');
  const usuarios = await res.json();
  const lista = document.getElementById('lista-usuarios-admin');

  lista.innerHTML = usuarios.map(u => `
    <div class="card-admin">
      <div class="card-admin-info">
        <div class="usuario">@${u.usuario}</div>
        <div class="descripcion">Rol: ${u.rol}</div>
      </div>
      ${u.usuario !== 'admin' ? `<button class="btn-borrar" onclick="borrarUsuario('${u.usuario}')">Borrar</button>` : ''}
    </div>
  `).join('');
}

async function borrarUsuario(nombre) {
  await fetch('/api/admin/usuarios/' + nombre, { method: 'DELETE' });
  cargarUsuarios();
}

// ===== CANALES =====
async function cargarCanales() {
  const res = await fetch('/api/admin/canales');
  const canales = await res.json();
  const lista = document.getElementById('lista-canales-admin');

  if (canales.length === 0) {
    lista.innerHTML = '<p class="vacio">No hay canales todavía.</p>';
    return;
  }

  lista.innerHTML = canales.map(c => `
    <div class="card-admin">
      <div class="card-admin-info">
        <div class="usuario">${c.nombre}</div>
        <div class="descripcion">Tipo: ${c.tipo}</div>
        <a href="${c.url}" target="_blank" class="link">${c.url}</a>
      </div>
      <button class="btn-borrar" onclick="borrarCanal(${c.id})">Borrar</button>
    </div>
  `).join('');
}

async function añadirCanal() {
  const nombre = document.getElementById('canal-nombre').value.trim();
  const url = document.getElementById('canal-url').value.trim();
  const tipo = document.getElementById('canal-tipo').value;
  const msg = document.getElementById('msg-canal');

  if (!nombre || !url) {
    msg.textContent = 'Rellena todos los campos.';
    msg.className = 'msg-error';
    return;
  }

  const res = await fetch('/api/admin/canales', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, url, tipo })
  });

  const datos = await res.json();
  if (datos.ok) {
    msg.textContent = 'Canal añadido.';
    msg.className = 'msg-ok';
    document.getElementById('canal-nombre').value = '';
    document.getElementById('canal-url').value = '';
    cargarCanales();
  }
}

async function borrarCanal(id) {
  await fetch('/api/admin/canales/' + id, { method: 'DELETE' });
  cargarCanales();
}

// ===== PISTAS =====
async function cargarPistas() {
  const res = await fetch('/api/admin/pistas');
  const pistasGuardadas = await res.json();
  const lista = document.getElementById('lista-pistas-admin');

  lista.innerHTML = nombresPistas.map(nombre => {
    const pista = pistasGuardadas.find(p => p.nombre === nombre);
    const videoId = pista ? pista.videoId : '';
    return `
      <div class="pista-row">
        <label>${nombre}</label>
        <input type="text" data-pista="${nombre}" value="${videoId}" placeholder="ID de YouTube (ej: ChdGuAJVxOY)">
      </div>
    `;
  }).join('');
}

async function guardarPistas() {
  const inputs = document.querySelectorAll('.pista-row input');
  const msg = document.getElementById('msg-pistas');

  for (const input of inputs) {
    const nombre = input.dataset.pista;
    const videoId = input.value.trim();
    if (videoId) {
      await fetch('/api/admin/pistas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, videoId })
      });
    }
  }

  msg.textContent = '¡Cambios guardados!';
  msg.className = 'msg-ok';
}

// ===== LOGOUT =====
document.getElementById('btn-logout').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/';
});

// ===== INICIO =====
comprobarSesion();