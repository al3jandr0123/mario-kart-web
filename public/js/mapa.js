const pistas = {
  "Castillo de Bowser":     { videos: ["ChdGuAJVxOY"] },
  "Caverna Ósea":           { videos: ["YYOi15wmnHY"] },
  "Aloea Arbórea":          { videos: ["2NATbreRoyk"] },
  "Cine Boo":               { videos: ["rgaf3mpjaWE"] },
  "Mirador Estelar":        { videos: ["Bm3LwvyFR5U"] },
  "Cielos Helados":         { videos: ["OwQFy0iS3fM"] },
  "Circuito Mario":         { videos: ["XCfjN98nZe4"] },
  "Fortaleza Aérea":        { videos: ["71963FiYoMs"] },
  "Fábrica de Toad":        { videos: ["8u-sSLLPdyA"] },
  "Gruta Diente de León":   { videos: ["maLM-_m7piI"] },
  "DK Alpino":              { videos: ["nlw8OwB1nqY"] },
  "Estadio Wario":          { videos: ["HoAClhK3AU4"] },
  "Pradera Mu-Mu":          { videos: ["wv3SmKhjG_o"] },
  "Cascadas Cheep Cheep":   { videos: ["hbX7ZnzfhEE"] },
  "Galeón de Wario":        { videos: ["sgvp2TmcRs0"] },
  "Bazar Shy Guy":          { videos: ["9IkI61eWA70"] },
  "Monte Chocolate":        { videos: ["mV4ElX0EHKs"] },
  "Estadio Peach":          { videos: ["tgI3A7XFMes"] },
  "Ciudad Salina":          { videos: ["M1IMt5xY_jk"] },
  "Circuito Mario Bros.":   { videos: ["pAGHIzOiNa0"] },
  "Desierto Sol-Sol":       { videos: ["fzId0uIOLlM"] },
  "Ciudad Corona":          { videos: ["f-WzzkB4N1U"] },
  "Sabana Salpicante":      { videos: ["0kzb876wzB8"] },
  "Playa Peach":            { videos: ["2crF-CdEfHw"] },
  "Cañón Ferroviario":      { videos: ["YA6Y8fUcwqo"] },
  "Puerto Espacial OK":     { videos: ["pM8qbz8c6PQ"] },
  "Playa Koopa":            { videos: ["JJ1PeT-jAdY"] },
  "Templo del Bloque ?":    { videos: ["YpZc1xIWu6U"] },
  "Jungla Dino Dino":       { videos: ["slj9OFcQ-Qk"] },
  "Senda Arcoíris":         { videos: ["t-UEMqEdB9I"] }
};

const nombresPistas = Object.keys(pistas);
const inputPista = document.getElementById('input-pista');
const btnBuscar = document.getElementById('btn-buscar');
const sugerenciasLista = document.getElementById('sugerencias-lista');
const modal = document.getElementById('modal');
const modalTitulo = document.getElementById('modal-titulo');
const modalVideos = document.getElementById('modal-videos');
const btnCerrar = document.getElementById('btn-cerrar');

// ===== SUGERENCIAS AL ESCRIBIR =====
inputPista.addEventListener('input', () => {
  const texto = inputPista.value.trim().toLowerCase();
  sugerenciasLista.innerHTML = '';
  if (texto.length < 2) return;

  const coincidencias = nombresPistas.filter(n =>
    n.toLowerCase().includes(texto)
  );

  coincidencias.forEach(nombre => {
    const item = document.createElement('div');
    item.classList.add('sugerencia-item');
    item.textContent = nombre;
    item.addEventListener('click', async () => {
      inputPista.value = nombre;
      sugerenciasLista.innerHTML = '';
      await mostrarPista(nombre);
    });
    sugerenciasLista.appendChild(item);
  });
});

// ===== BUSCAR =====
btnBuscar.addEventListener('click', buscar);
inputPista.addEventListener('keydown', (e) => { if (e.key === 'Enter') buscar(); });

async function buscar() {
  const texto = inputPista.value.trim();
  sugerenciasLista.innerHTML = '';
  if (!texto) return;

  const encontrada = nombresPistas.find(n =>
    n.toLowerCase() === texto.toLowerCase()
  );

  if (encontrada) {
    await mostrarPista(encontrada);
  } else {
    const primera = nombresPistas.find(n =>
      n.toLowerCase().includes(texto.toLowerCase())
    );
    if (primera) await mostrarPista(primera);
  }
}

// ===== MOSTRAR VÍDEOS =====
async function mostrarPista(nombre) {
  modalTitulo.textContent = '🏁 ' + nombre;
  modalVideos.innerHTML = '<p class="sin-videos">Cargando...</p>';
  modal.classList.add('abierto');

  try {
    const res = await fetch('/api/pistas');
    const pistasServidor = await res.json();
    const pistaServidor = pistasServidor.find(p => p.nombre === nombre);

    if (pistaServidor && pistaServidor.videoId) {
      modalVideos.innerHTML = `
        <div class="video-card">
          <div class="video-wrapper">
            <iframe src="https://www.youtube.com/embed/${pistaServidor.videoId}" frameborder="0" allowfullscreen></iframe>
          </div>
          <div class="video-label">Vídeo oficial</div>
        </div>
      `;
      return;
    }
  } catch (e) {}

  // Si no hay en el servidor usar los del código
  const pista = pistas[nombre];
  const videosValidos = pista ? pista.videos.filter(id => id && !id.startsWith('VIDEO_ID')) : [];

  if (videosValidos.length === 0) {
    modalVideos.innerHTML = '<p class="sin-videos">Aún no hay vídeos para esta pista.</p>';
  } else {
    modalVideos.innerHTML = videosValidos.map((id, i) => `
      <div class="video-card">
        <div class="video-wrapper">
          <iframe src="https://www.youtube.com/embed/${id}" frameborder="0" allowfullscreen></iframe>
        </div>
        <div class="video-label">Vídeo ${i + 1}</div>
      </div>
    `).join('');
  }
}

// ===== CERRAR MODAL =====
btnCerrar.addEventListener('click', cerrarModal);
modal.addEventListener('click', (e) => { if (e.target === modal) cerrarModal(); });

function cerrarModal() {
  modal.classList.remove('abierto');
  modalVideos.innerHTML = '';
}