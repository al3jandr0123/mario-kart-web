// ===== ELEMENTOS =====
const zonaNoLogueado = document.getElementById('zona-no-logueado');
const zonaLogueado = document.getElementById('zona-logueado');
const nombreUsuario = document.getElementById('nombre-usuario');
const btnLogout = document.getElementById('btn-logout');
const inputLink = document.getElementById('input-link');
const inputDescripcion = document.getElementById('input-descripcion');
const btnPublicar = document.getElementById('btn-publicar');
const mensajeForm = document.getElementById('mensaje-form');
const previewContainer = document.getElementById('preview-container');
const previewIframe = document.getElementById('preview-iframe');
const listaSugerencias = document.getElementById('lista-sugerencias');

// ===== COMPROBAR SESIÓN =====
async function comprobarSesion() {
  const res = await fetch('/api/sesion');
  const datos = await res.json();

  if (datos.logueado) {
    zonaNoLogueado.style.display = 'none';
    zonaLogueado.style.display = 'block';
    nombreUsuario.textContent = datos.usuario;
    btnLogout.style.display = 'block';
    cargarSugerencias();
  } else {
    zonaNoLogueado.style.display = 'block';
    zonaLogueado.style.display = 'none';
  }
}

// ===== PREVIEW DEL LINK =====
function obtenerEmbedUrl(url) {
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }

  // Twitch clip
  const twClip = url.match(/twitch\.tv\/\S+\/clip\/([a-zA-Z0-9_-]+)/);
  if (twClip) {
    return `https://clips.twitch.tv/embed?clip=${twClip[1]}&parent=localhost`;
  }

  return null;
}

inputLink.addEventListener('input', () => {
  const embedUrl = obtenerEmbedUrl(inputLink.value.trim());
  if (embedUrl) {
    previewIframe.src = embedUrl;
    previewContainer.style.display = 'block';
  } else {
    previewContainer.style.display = 'none';
    previewIframe.src = '';
  }
});

// ===== PUBLICAR SUGERENCIA =====
btnPublicar.addEventListener('click', async () => {
  const link = inputLink.value.trim();
  const descripcion = inputDescripcion.value.trim();

  if (!link || !descripcion) {
    mensajeForm.textContent = 'Rellena todos los campos.';
    mensajeForm.className = 'error';
    return;
  }

  const res = await fetch('/api/sugerencias', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ link, descripcion })
  });

  const datos = await res.json();

  if (datos.ok) {
    mensajeForm.textContent = '¡Sugerencia publicada!';
    mensajeForm.className = 'ok';
    inputLink.value = '';
    inputDescripcion.value = '';
    previewContainer.style.display = 'none';
    previewIframe.src = '';
    cargarSugerencias();
  } else {
    mensajeForm.textContent = datos.mensaje;
    mensajeForm.className = 'error';
  }
});

// ===== CARGAR SUGERENCIAS =====
async function cargarSugerencias() {
  const res = await fetch('/api/sugerencias');
  const sugerencias = await res.json();

  if (sugerencias.length === 0) {
    listaSugerencias.innerHTML = '<p style="color: var(--gris-texto); text-align:center; padding: 20px 0;">Aún no hay sugerencias. ¡Sé el primero!</p>';
    return;
  }

  listaSugerencias.innerHTML = sugerencias.map(s => {
    const embedUrl = obtenerEmbedUrl(s.link);
    const previewHtml = embedUrl
      ? `<div class="card-preview"><iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe></div>`
      : '';

    return `
      <div class="card-sugerencia">
        <div class="card-sugerencia-header">
          <span class="card-usuario">@${s.usuario}</span>
          <span class="card-fecha">${s.fecha}</span>
        </div>
        <p class="card-descripcion">${s.descripcion}</p>
        ${previewHtml}
        <a href="${s.link}" target="_blank" class="card-link">${s.link}</a>
      </div>
    `;
  }).join('');
}

// ===== LOGOUT =====
btnLogout.addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/';
});

// ===== INICIO =====
comprobarSesion();