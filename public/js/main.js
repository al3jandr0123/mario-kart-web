// ===== REGISTRO =====
document.getElementById('btn-registro').addEventListener('click', async () => {
  const usuario = document.getElementById('reg-usuario').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  const mensaje = document.getElementById('mensaje-registro');

  const res = await fetch('/api/registro', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, password })
  });

  const datos = await res.json();
  mensaje.textContent = datos.mensaje;
  mensaje.style.color = datos.ok ? '#68d391' : '#fc8181';

  if (datos.ok) {
    setTimeout(() => {
      window.location.href = '/sugerencias';
    }, 1000);
  }
});

// ===== LOGIN =====
document.getElementById('btn-login').addEventListener('click', async () => {
  const usuario = document.getElementById('login-usuario').value.trim();
  const password = document.getElementById('login-password').value.trim();
  const mensaje = document.getElementById('mensaje-login');

  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usuario, password })
  });

  const datos = await res.json();
  mensaje.textContent = datos.mensaje;
  mensaje.style.color = datos.ok ? '#68d391' : '#fc8181';

  if (datos.ok) {
    setTimeout(() => {
      window.location.href = '/sugerencias';
    }, 1000);
  }
});