// ===== VARIABLES =====
let modoActual = 'mkworld12p';

const btnModos = document.querySelectorAll('.btn-modo');
const inputJugador = document.getElementById('input-jugador');
const btnBuscar = document.getElementById('btn-buscar');
const resultado = document.getElementById('resultado');

// ===== SELECTOR DE MODO =====
btnModos.forEach(btn => {
  btn.addEventListener('click', () => {
    btnModos.forEach(b => b.classList.remove('activo'));
    btn.classList.add('activo');
    modoActual = btn.dataset.modo;
  });
});

// ===== BUSCAR AL PULSAR BOTÓN =====
btnBuscar.addEventListener('click', () => {
  const nombre = inputJugador.value.trim();
  if (nombre === '') return;
  buscarJugador(nombre);
});

// ===== BUSCAR AL PULSAR ENTER =====
inputJugador.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const nombre = inputJugador.value.trim();
    if (nombre === '') return;
    buscarJugador(nombre);
  }
});

// ===== FUNCIÓN PRINCIPAL =====
async function buscarJugador(nombre) {
  resultado.innerHTML = '<p class="loading">Buscando jugador...</p>';

  try {
    const res = await fetch(`/api/jugador?name=${encodeURIComponent(nombre)}&game=${modoActual}`);
    const json = await res.json();

    if (!json.ok) {
      resultado.innerHTML = `<p class="error">${json.mensaje}</p>`;
      return;
    }

    mostrarJugador(json.datos);

  } catch (error) {
    resultado.innerHTML = '<p class="error">Error al conectar con el servidor.</p>';
  }
}

// ===== MOSTRAR RESULTADOS =====
function mostrarJugador(datos) {
  const winRate = Math.round(datos.winRate * 100);
  const modo = modoActual === 'mkworld12p' ? '12 jugadores' : '24 jugadores';

  resultado.innerHTML = `
    <div class="card-jugador">
      <div class="card-header">
        <div>
          <div class="card-nombre">${datos.name}</div>
          <div class="card-pais">${datos.countryName} · Modo ${modo}</div>
        </div>
        <div class="card-division">${datos.rank}</div>
      </div>

      <div class="card-stats">
        <div class="stat">
          <div class="stat-valor">${datos.mmr}</div>
          <div class="stat-etiqueta">MMR</div>
        </div>
        <div class="stat">
          <div class="stat-valor">#${datos.overallRank}</div>
          <div class="stat-etiqueta">Ranking global</div>
        </div>
        <div class="stat">
          <div class="stat-valor">${datos.eventsPlayed}</div>
          <div class="stat-etiqueta">Partidas jugadas</div>
        </div>
        <div class="stat">
          <div class="stat-valor">${winRate}%</div>
          <div class="stat-etiqueta">Victorias</div>
        </div>
        <div class="stat">
          <div class="stat-valor">${datos.largestGain}</div>
          <div class="stat-etiqueta">Mayor ganancia</div>
        </div>
        <div class="stat">
          <div class="stat-valor">${datos.averageScore}</div>
          <div class="stat-etiqueta">Puntuación media</div>
        </div>
      </div>

      <a href="${datos.registryLink}" target="_blank" class="ver-perfil">
        Ver perfil completo en MKCentral →
      </a>
    </div>
  `;
}