// Configuration
const API_URL = 'https://api-htb-huaz-git-main-h4ckerlites-projects.vercel.app/api/boxes';
const cardsContainer = document.getElementById('cardsContainer');
const searchInput = document.getElementById('searchInput');
const machineCounter = document.getElementById('machineCounter');
const cardsPerPageSelect = document.getElementById('cardsPerPage');
const firstPageBtn = document.getElementById('firstPage');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const lastPageBtn = document.getElementById('lastPage');
const pageIndicator = document.getElementById('pageIndicator');
const errorDiv = document.getElementById('error');
const modal = document.getElementById('modal');
const modalClose = document.getElementById('modalClose');
const modalVideo = document.getElementById('modalVideo');
const modalTitle = document.getElementById('modalTitle');
const modalDifficulty = document.getElementById('modalDifficulty');
const modalIp = document.getElementById('modalIp');
const modalOs = document.getElementById('modalOs');
const modalTechniques = document.getElementById('modalTechniques');
const modalCerts = document.getElementById('modalCerts');

let machines = [];
let filteredMachines = [];
let currentPage = 1;
let cardsPerPage = parseInt(cardsPerPageSelect.value);

// Mapeo de Dificultad a clases CSS
const dificultadMap = {
  'Fácil': 'facil',
  'Media': 'media',
  'Difícil': 'dificil',
  'Insane': 'insane'
};

// Fetch machines from API
async function fetchMachines() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Error al obtener los datos');
    machines = await response.json();
    // Normalizar datos: convertir tecnicas y certificaciones a arrays
    machines = machines.map(machine => ({
      ...machine,
      tecnicas: machine.tecnicas ? machine.tecnicas.split(',').map(t => t.trim()) : [],
      certificaciones: machine.certificaciones ? machine.certificaciones.split(',').map(c => c.trim()) : [],
    }));
    filteredMachines = machines;
    updateCounter();
    renderCards();
  } catch (error) {
    errorDiv.textContent = 'Error al cargar las máquinas: ' + error.message;
  }
}

// Update machine counter
function updateCounter() {
  machineCounter.textContent = filteredMachines.length;
}

// Render cards for current page
function renderCards() {
  const start = (currentPage - 1) * cardsPerPage;
  const end = start + cardsPerPage;
  const pageMachines = filteredMachines.slice(start, end);

  cardsContainer.innerHTML = '';
  pageMachines.forEach(machine => {
    const card = document.createElement('div');
    card.className = 'htb-card p-6';
    const dificultad = machine.Dificultad || 'Desconocida';
    const dificultadClass = dificultadMap[machine.Dificultad] || 'desconocida';
    card.innerHTML = `
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-xl font-bold">${machine.nombre || 'Sin nombre'}</h3>
      </div>
      <div class="flex flex-wrap gap-2 mb-4">
        <span class="pill-${dificultadClass} px-3 py-1 rounded-full text-sm">${dificultad}</span>
        <span class="pill-os px-3 py-1 rounded-full text-sm">${machine.OS || 'Desconocido'}</span>
      </div>
      <p class="text-gray-400 font-mono mb-4">${machine.IP || 'Sin IP'}</p>
      <div class="mb-4">
        <p class="text-gray-400 mb-1">Técnicas:</p>
        <div class="flex flex-wrap gap-2">
          ${machine.tecnicas.map(tech => `<span class="tech-pill">${tech}</span>`).join('')}
        </div>
      </div>
      <div>
        <p class="text-gray-400 mb-1">Certificaciones:</p>
        <div class="flex flex-wrap gap-2">
          ${machine.certificaciones.map(cert => `<span class="cert-pill">${cert}</span>`).join('')}
        </div>
      </div>
    `;
    card.addEventListener('click', () => openModal(machine));
    cardsContainer.appendChild(card);
  });

  updatePagination();
}

// Update pagination controls
function updatePagination() {
  const totalPages = Math.ceil(filteredMachines.length / cardsPerPage);
  pageIndicator.textContent = `Página ${currentPage} de ${totalPages}`;
  firstPageBtn.disabled = currentPage === 1;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages;
  lastPageBtn.disabled = currentPage === totalPages;
}

// Open modal with machine details
function openModal(machine) {
  modalTitle.textContent = machine.nombre || 'Sin nombre';
  const dificultad = machine.Dificultad || 'Desconocida';
  const dificultadClass = dificultadMap[machine.Dificultad] || 'desconocida';
  modalDifficulty.innerHTML = `<span class="pill-${dificultadClass} px-3 py-1 rounded-full text-sm">${dificultad}</span>`;
  modalIp.textContent = machine.IP || 'Sin IP';
  modalOs.textContent = machine.OS || 'Desconocido';
  modalOs.className = 'pill-os px-3 py-1 rounded-full text-sm';
  modalTechniques.innerHTML = machine.tecnicas.map(tech => `<span class="tech-pill">${tech}</span>`).join('');
  modalCerts.innerHTML = machine.certificaciones.map(cert => `<span class="cert-pill">${cert}</span>`).join('');

  // Handle video (using writeup field)
  if (machine.writeup) {
    const videoId = machine.writeup.match(/(?:v=)([^&]+)/)?.[1];
    const embedUrl = videoId ? `https://www.youtube.com/embed/${videoId}` : machine.writeup;
    modalVideo.innerHTML = `
      <iframe class="modal-video" src="${embedUrl}" frameborder="0" allowfullscreen></iframe>
    `;
  } else {
    modalVideo.innerHTML = '<p class="text-gray-400">No hay video disponible</p>';
  }

  modal.style.display = 'flex';
}

// Close modal
modalClose.addEventListener('click', () => {
  modal.style.display = 'none';
  modalVideo.innerHTML = '';
});

// Close modal when clicking outside
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.style.display = 'none';
    modalVideo.innerHTML = '';
  }
});

// Search functionality
searchInput.addEventListener('input', () => {
  const query = searchInput.value.toLowerCase();
  filteredMachines = machines.filter(machine =>
    (machine.nombre || '').toLowerCase().includes(query) ||
    (machine.OS || '').toLowerCase().includes(query) ||
    (machine.Dificultad || '').toLowerCase().includes(query) ||
    machine.certificaciones.some(cert => cert.toLowerCase().includes(query)) ||
    machine.tecnicas.some(tech => tech.toLowerCase().includes(query))
  );
  currentPage = 1;
  updateCounter();
  renderCards();
});

// Cards per page change
cardsPerPageSelect.addEventListener('change', () => {
  cardsPerPage = parseInt(cardsPerPageSelect.value);
  currentPage = 1;
  renderCards();
});

// Pagination controls
firstPageBtn.addEventListener('click', () => {
  currentPage = 1;
  renderCards();
});

prevPageBtn.addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage--;
    renderCards();
  }
});

nextPageBtn.addEventListener('click', () => {
  const totalPages = Math.ceil(filteredMachines.length / cardsPerPage);
  if (currentPage < totalPages) {
    currentPage++;
    renderCards();
  }
});

lastPageBtn.addEventListener('click', () => {
  currentPage = Math.ceil(filteredMachines.length / cardsPerPage);
  renderCards();
});

// Initialize
fetchMachines();