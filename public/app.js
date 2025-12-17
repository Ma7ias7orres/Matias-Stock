const API_BASE = '/api';

let authToken = localStorage.getItem('authToken') || null;
let currentUser = localStorage.getItem('currentUser')
  ? JSON.parse(localStorage.getItem('currentUser'))
  : null;

const authSection = document.getElementById('auth-section');
const equiposSection = document.getElementById('equipos-section');
const authInfo = document.getElementById('auth-info');
const userInfo = document.getElementById('user-info');
const authMessage = document.getElementById('auth-message');
const logoutBtn = document.getElementById('logout-btn');

const loginForm = document.getElementById('login-form-element');
const registerForm = document.getElementById('register-form-element');
const loginContainer = document.getElementById('login-form');
const registerContainer = document.getElementById('register-form');

const equipoForm = document.getElementById('equipo-form');
const equipoIdInput = document.getElementById('equipo-id');
const equipoNombreInput = document.getElementById('equipo-nombre');
const equipoMarcaInput = document.getElementById('equipo-marca');
const equipoModeloInput = document.getElementById('equipo-modelo');
const equipoIaeTitleInput = document.getElementById('equipo-iae-title');
const equipoWorklistRisInput = document.getElementById('equipo-worklist-ris');
const equipoModalidadInput = document.getElementById('equipo-modalidad');
const equipoDescripcionInput = document.getElementById('equipo-descripcion');
const equipoLugarInput = document.getElementById('equipo-lugar');
const equipoStockInput = document.getElementById('equipo-stock');
const equipoEspecialidadInput = document.getElementById('equipo-especialidad');
const equipoIpInput = document.getElementById('equipo-ip');
const equipoPuertoInput = document.getElementById('equipo-puerto');
const equipoMacInput = document.getElementById('equipo-mac');
const equipoSerieInput = document.getElementById('equipo-serie');
const equipoProtocoloInput = document.getElementById('equipo-protocolo');
const equipoCancelarBtn = document.getElementById('equipo-cancelar-btn');
const equiposTableBody = document.querySelector('#equipos-table tbody');
const equiposMessage = document.getElementById('equipos-message');

const filtroBusquedaInput = document.getElementById('filtro-busqueda');
const filtroLugarSelect = document.getElementById('filtro-lugar');
const printBtn = document.getElementById('btn-imprimir');

const tabDashboard = document.getElementById('tab-dashboard');
const tabGestion = document.getElementById('tab-gestion');
const subviewDashboard = document.getElementById('equipos-dashboard');
const subviewGestion = document.getElementById('equipos-gestion');
const tabConfig = document.getElementById('tab-config');
const subviewConfig = document.getElementById('equipos-configuraciones');
const btnWorklist = document.getElementById('btn-worklist');

let equiposCache = [];

function updateEquiposPermissions() {
  if (!equipoForm) return;

  if (currentUser && currentUser.role === 'tecnico') {
    equipoForm.classList.add('hidden');
  } else {
    equipoForm.classList.remove('hidden');
  }
}

function updateAuthUI() {
  if (authToken && currentUser) {
    authSection.classList.add('hidden');
    equiposSection.classList.remove('hidden');
    authInfo.classList.remove('hidden');
    if (userInfo) {
      userInfo.textContent = `${currentUser.nombre} (${currentUser.email}) - Rol: ${currentUser.role}`;
    }
    updateEquiposPermissions();
    // Mostrar u ocultar la pestaña Configuraciones según rol
    if (tabConfig) {
      tabConfig.style.display = currentUser && currentUser.role === 'admin' ? 'inline-block' : 'none';
    }
    loadEquipos();
  } else {
    authSection.classList.remove('hidden');
    authInfo.classList.add('hidden');
    equiposSection.classList.add('hidden');
    if (userInfo) {
      userInfo.textContent = '';
    }
    if (equipoForm) {
      equipoForm.classList.remove('hidden');
    }
  }
}

async function apiRequest(path, options = {}) {
  const headers = options.headers || {};

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // ignore parse errors
  }

  if (!res.ok) {
    const message = (data && data.error) || `Error ${res.status}`;
    throw new Error(message);
  }

  return data;
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authMessage.textContent = '';
  authMessage.className = 'message mb-4';

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    authToken = data.token;
    currentUser = data.user;

    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    authMessage.textContent = 'Login correcto';
    authMessage.className = 'message mb-4 text-green-600';
    
    // Limpiar formulario de login
    loginForm.reset();
    
    updateAuthUI();
  } catch (err) {
    authMessage.textContent = err.message;
    authMessage.className = 'message mb-4 text-red-600';
  }
});

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  authMessage.textContent = '';
  authMessage.className = 'message mb-4';

  const nombre = document.getElementById('register-nombre').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password }),
    });

    authToken = data.token;
    currentUser = data.user;

    localStorage.setItem('authToken', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    authMessage.textContent = 'Registro exitoso';
    authMessage.className = 'message mb-4 text-green-600';
    
    // Limpiar formulario de registro
    registerForm.reset();
    
    updateAuthUI();
  } catch (err) {
    authMessage.textContent = err.message;
    authMessage.className = 'message mb-4 text-red-600';
  }
});

logoutBtn.addEventListener('click', () => {
  authToken = null;
  currentUser = null;
  localStorage.removeItem('authToken');
  localStorage.removeItem('currentUser');
  equiposCache = [];
  equiposTableBody.innerHTML = '';
  equiposMessage.textContent = '';
  updateDashboardStats(equiposCache);
  
  // Limpiar formulario de equipo
  resetEquipoForm();
  
  // Actualizar UI para mostrar login y ocultar equipos
  authSection.classList.remove('hidden');
  equiposSection.classList.add('hidden');
  authInfo.classList.add('hidden');
  
  // Resetear formularios de auth
  loginForm.reset();
  registerForm.reset();
  loginContainer.classList.remove('hidden');
  registerContainer.classList.add('hidden');
  authMessage.textContent = '';
});

async function loadEquipos() {
  equiposMessage.textContent = '';
  equiposTableBody.innerHTML = '';

  try {
    const data = await apiRequest('/equipos', { method: 'GET' });

    equiposCache = Array.isArray(data) ? data : [];

    if (equiposCache.length === 0) {
      equiposMessage.textContent = 'No hay equipos cargados.';
      renderEquiposTable([]);
      updateLugarOptions(equiposCache);
      updateDashboardStats(equiposCache);
      return;
    }

    updateLugarOptions(equiposCache);
    applyFilters();
    updateDashboardStats(equiposCache);
  } catch (err) {
    equiposCache = [];
    equiposMessage.textContent = err.message;
    renderEquiposTable([]);
    updateLugarOptions(equiposCache);
    updateDashboardStats(equiposCache);
  }
}

function renderEquiposTable(equipos) {
  equiposTableBody.innerHTML = '';

  equipos.forEach((eq) => {
    const tr = document.createElement('tr');
    const isAdmin = currentUser && currentUser.role === 'admin';
    const actionsHtml = isAdmin
      ? `<button data-id="${eq.id}" class="edit-btn bg-blue-600 hover:bg-blue-700 text-white text-xs px-2 py-1 rounded mr-2">Editar</button>
          <button data-id="${eq.id}" class="delete-btn secondary bg-red-600 hover:bg-red-700 text-white text-xs px-2 py-1 rounded">Eliminar</button>`
      : '<span class="text-muted small">Solo lectura</span>';

    tr.innerHTML = `
        <td>${eq.id}</td>
        <td>${eq.nombre || ''}</td>
        <td>${eq.marca || ''}</td>
        <td>${eq.modelo || ''}</td>
        <td>${eq.iae_title || ''}</td>
        <td>${eq.worklist_ris || ''}</td>
        <td>${eq.modalidad || ''}</td>
        <td>${eq.especialidad || ''}</td>
        <td>${eq.ip || ''}</td>
        <td>${eq.puerto || ''}</td>
        <td>${eq.mac || ''}</td>
        <td>${eq.serie || ''}</td>
        <td>${eq.protocolo || ''}</td>
        <td>${eq.descripcion || ''}</td>
        <td>${eq.lugar_ubicado || ''}</td>
        <td>${eq.stock ?? ''}</td>
        <td>
          ${actionsHtml}
        </td>
      `;
    equiposTableBody.appendChild(tr);
  });
}

function updateLugarOptions(equipos) {
  if (!filtroLugarSelect) return;

  const previousValue = filtroLugarSelect.value;

  filtroLugarSelect.innerHTML = '';
  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = 'Todas las modalidades';
  filtroLugarSelect.appendChild(defaultOption);

  if (!Array.isArray(equipos) || equipos.length === 0) {
    return;
  }

  const modalidades = Array.from(
    new Set(
      equipos
        .map((eq) => eq.modalidad)
        .filter((modalidad) => typeof modalidad === 'string' && modalidad.trim() !== '')
    )
  ).sort((a, b) => a.localeCompare(b, 'es'));

  modalidades.forEach((modalidad) => {
    const opt = document.createElement('option');
    opt.value = modalidad;
    opt.textContent = modalidad;
    filtroLugarSelect.appendChild(opt);
  });

  if (modalidades.includes(previousValue)) {
    filtroLugarSelect.value = previousValue;
  }
}

function applyFilters() {
  if (!Array.isArray(equiposCache) || equiposCache.length === 0) {
    renderEquiposTable([]);
    return;
  }

  let filtrados = equiposCache.slice();

  if (filtroBusquedaInput) {
    const term = filtroBusquedaInput.value.trim().toLowerCase();
    if (term) {
      filtrados = filtrados.filter((eq) => {
        const campos = [
          eq.nombre,
          eq.marca,
          eq.modelo,
          eq.iae_title,
          eq.worklist_ris,
          eq.descripcion,
          eq.modalidad,
          eq.especialidad,
          eq.ip,
          eq.puerto,
          eq.mac,
          eq.serie,
          eq.protocolo,
          eq.lugar_ubicado,
        ];
        return campos.some(
          (campo) =>
            typeof campo === 'string' && campo.toLowerCase().includes(term)
        );
      });
    }
  }

  if (filtroLugarSelect && filtroLugarSelect.value) {
    const modalidadSeleccionada = filtroLugarSelect.value;
    filtrados = filtrados.filter((eq) => eq.modalidad === modalidadSeleccionada);
  }

  if (filtrados.length === 0) {
    equiposMessage.textContent = 'No se encontraron equipos con esos filtros.';
  } else {
    equiposMessage.textContent = '';
  }

  renderEquiposTable(filtrados);
}

function updateDashboardStats(equipos) {
  const totalElement = document.getElementById('stat-total-equipos');
  const stockElement = document.getElementById('stat-stock-total');
  const lugaresElement = document.getElementById('stat-lugares');

  if (!totalElement || !stockElement || !lugaresElement) {
    return;
  }

  if (!Array.isArray(equipos) || equipos.length === 0) {
    totalElement.textContent = '0';
    stockElement.textContent = '0';
    lugaresElement.textContent = '0';
    return;
  }

  const totalEquipos = equipos.length;
  const stockTotal = equipos.reduce(
    (acc, eq) => acc + (Number(eq.stock) || 0),
    0
  );
  const especialidades = new Set(
    equipos
      .map((eq) => eq.especialidad)
      .filter((especialidad) => typeof especialidad === 'string' && especialidad.trim() !== '')
  );

  totalElement.textContent = totalEquipos.toString();
  stockElement.textContent = stockTotal.toString();
  lugaresElement.textContent = especialidades.size.toString();
}

equiposTableBody.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('.edit-btn');
  const deleteBtn = e.target.closest('.delete-btn');

  if (editBtn) {
    const id = editBtn.getAttribute('data-id');
    try {
      const eq = await apiRequest(`/equipos/${id}`, { method: 'GET' });
      fillEquipoForm(eq);
    } catch (err) {
      equiposMessage.textContent = err.message;
    }
  }

  if (deleteBtn) {
    const id = deleteBtn.getAttribute('data-id');
    if (!confirm('¿Seguro que deseas eliminar este equipo? (Solo admin)')) return;

    try {
      await apiRequest(`/equipos/${id}`, { method: 'DELETE' });
      equiposMessage.textContent = 'Equipo eliminado correctamente.';
      resetEquipoForm();
      loadEquipos();
    } catch (err) {
      equiposMessage.textContent = err.message;
    }
  }
});

function fillEquipoForm(eq) {
  equipoIdInput.value = eq.id;
  equipoNombreInput.value = eq.nombre || '';
  equipoMarcaInput.value = eq.marca || '';
  equipoModeloInput.value = eq.modelo || '';
  equipoIaeTitleInput.value = eq.iae_title || '';
  equipoWorklistRisInput.value = eq.worklist_ris || '';
  equipoModalidadInput.value = eq.modalidad || '';
  equipoDescripcionInput.value = eq.descripcion || '';
  equipoLugarInput.value = eq.lugar_ubicado || '';
  equipoEspecialidadInput.value = eq.especialidad || '';
  equipoIpInput.value = eq.ip || '';
  equipoPuertoInput.value = eq.puerto || '';
  equipoMacInput.value = eq.mac || '';
  equipoSerieInput.value = eq.serie || '';
  equipoProtocoloInput.value = eq.protocolo || '';
  equipoStockInput.value = eq.stock ?? 0;
}

function resetEquipoForm() {
  equipoIdInput.value = '';
  equipoNombreInput.value = '';
  equipoMarcaInput.value = '';
  equipoModeloInput.value = '';
  equipoIaeTitleInput.value = '';
  equipoWorklistRisInput.value = '';
   equipoModalidadInput.value = '';
  equipoDescripcionInput.value = '';
  equipoLugarInput.value = '';
  equipoEspecialidadInput.value = '';
  equipoIpInput.value = '';
  equipoPuertoInput.value = '';
  equipoMacInput.value = '';
  equipoSerieInput.value = '';
  equipoProtocoloInput.value = '';
  equipoStockInput.value = 0;
}

 equipoCancelarBtn.addEventListener('click', () => {
  resetEquipoForm();
});

equipoForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  equiposMessage.textContent = '';

  const id = equipoIdInput.value;
  const payload = {
    nombre: equipoNombreInput.value.trim(),
    marca: equipoMarcaInput.value.trim(),
    modelo: equipoModeloInput.value.trim(),
    iae_title: equipoIaeTitleInput.value.trim() || null,
    worklist_ris: equipoWorklistRisInput.value.trim() || null,
    modalidad: equipoModalidadInput.value.trim() || null,
    descripcion: equipoDescripcionInput.value.trim() || null,
    lugar_ubicado: equipoLugarInput.value.trim() || null,
    especialidad: equipoEspecialidadInput.value.trim() || null,
    ip: equipoIpInput.value.trim() || null,
    puerto: equipoPuertoInput.value.trim() || null,
    mac: equipoMacInput.value.trim() || null,
    serie: equipoSerieInput.value.trim() || null,
    protocolo: equipoProtocoloInput.value.trim() || null,
    stock: Number(equipoStockInput.value) || 0,
  };

  try {
    if (id) {
      await apiRequest(`/equipos/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      equiposMessage.textContent = 'Equipo actualizado correctamente.';
    } else {
      await apiRequest('/equipos', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      equiposMessage.textContent = 'Equipo creado correctamente.';
    }

    resetEquipoForm();
    loadEquipos();
  } catch (err) {
    equiposMessage.textContent = err.message;
  }
});

if (filtroBusquedaInput) {
  filtroBusquedaInput.addEventListener('input', applyFilters);
}

if (filtroLugarSelect) {
  filtroLugarSelect.addEventListener('change', applyFilters);
}

if (printBtn) {
  printBtn.addEventListener('click', () => {
    window.print();
  });
}

if (tabDashboard && tabGestion) {
  tabDashboard.addEventListener('click', () => setActiveTab('dashboard'));
  tabGestion.addEventListener('click', () => setActiveTab('gestion'));
  if (tabConfig) tabConfig.addEventListener('click', () => setActiveTab('config'));
}

const toggleToRegister = document.getElementById('toggle-to-register');
const toggleToLogin = document.getElementById('toggle-to-login');

if (toggleToRegister) {
  toggleToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    loginContainer.classList.add('hidden');
    registerContainer.classList.remove('hidden');
  });
}

if (toggleToLogin) {
  toggleToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    registerContainer.classList.add('hidden');
    loginContainer.classList.remove('hidden');
  });
}

updateAuthUI();

// Worklist modal data and handlers
const WORKLIST_ENTRIES = [
  {
    lugar: 'Villa Mercedes',
    ip: '10.16.107.82',
    ae: 'SLWL3',
    puerto: '5555',
    calling: 'ct_mcdes',
    siteID: '53',
  },
  {
    lugar: 'Villa Merlo',
    ip: '10.16.107.84',
    ae: 'SLWL5',
    puerto: '5555',
    calling: 'ctmerlo',
    siteID: '54',
  },
  {
    lugar: 'Pediatrico',
    ip: '10.16.107.83',
    ae: 'SLWL4',
    puerto: '5555',
    calling: 'TESTMH',
    siteID: '55',
  },
  {
    lugar: 'Hospital Ramon Carrillo',
    ip: '10.16.107.15',
    ae: 'SLMWL',
    puerto: '5555',
    calling: 'ECOENDO',
    siteID: '1',
  },
  {
    lugar: 'RPDI',
    ip: '10.16.107.55',
    ae: 'pacs-FIR',
    puerto: '2104',
    calling: 'FDR-MAMO-MC',
    siteID: '',
  },
  {
    lugar: 'Envio a pacs',
    ip: '10.16.107.13',
    ae: 'phia-pacsFIR',
    puerto: '2104',
    calling: '',
    siteID: '',
  },
];

const worklistModal = document.getElementById('worklist-modal');
const worklistTableBody = document.getElementById('worklist-table-body');
const worklistCloseBtn = document.getElementById('worklist-close-btn');

function renderWorklistTable() {
  if (!worklistTableBody) return;
  worklistTableBody.innerHTML = '';
  WORKLIST_ENTRIES.forEach((entry) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${entry.lugar}</td>
      <td>${entry.ip}</td>
      <td>${entry.ae}</td>
      <td>${entry.puerto}</td>
      <td>${entry.calling}</td>
      <td>${entry.siteID}</td>
    `;
    worklistTableBody.appendChild(tr);
  });
}

function openWorklistModal() {
  if (!worklistModal) return;
  renderWorklistTable();
  worklistModal.classList.remove('hidden');
}

function closeWorklistModal() {
  if (!worklistModal) return;
  worklistModal.classList.add('hidden');
}

if (btnWorklist) {
  btnWorklist.addEventListener('click', (e) => {
    e.preventDefault();
    if (currentUser && currentUser.role === 'admin') {
      openWorklistModal();
    } else {
      alert('No tienes permisos para ver esta sección');
    }
  });
}

if (worklistCloseBtn) {
  worklistCloseBtn.addEventListener('click', (e) => {
    e.preventDefault();
    closeWorklistModal();
  });
}

if (worklistModal) {
  worklistModal.addEventListener('click', (e) => {
    if (e.target === worklistModal) closeWorklistModal();
  });
}

function setActiveTab(tab) {
  if (!tabDashboard || !tabGestion || !subviewDashboard || !subviewGestion) {
    return;
  }
  tabDashboard.classList.remove('tab-active');
  tabGestion.classList.remove('tab-active');
  if (tabConfig) tabConfig.classList.remove('tab-active');

  if (tab === 'dashboard') {
    tabDashboard.classList.add('tab-active');
    subviewDashboard.classList.remove('hidden');
    subviewGestion.classList.add('hidden');
    if (subviewConfig) subviewConfig.classList.add('hidden');
  } else if (tab === 'gestion') {
    tabGestion.classList.add('tab-active');
    subviewDashboard.classList.add('hidden');
    subviewGestion.classList.remove('hidden');
    if (subviewConfig) subviewConfig.classList.add('hidden');
  } else if (tab === 'config') {
    if (!subviewConfig) return;
    if (tabConfig) tabConfig.classList.add('tab-active');
    subviewDashboard.classList.add('hidden');
    subviewGestion.classList.add('hidden');
    subviewConfig.classList.remove('hidden');
  }
}
