// State variables
let agents = [];
let editingId = null;

// DOM Elements
const form = document.getElementById('agent-form');
const grid = document.getElementById('agents-grid');
const countDisplay = document.getElementById('agent-count');
const searchInput = document.getElementById('search-input');
const roleFilter = document.getElementById('filter-role');
const randomBtn = document.getElementById('random-btn');
const emptyState = document.getElementById('empty-state');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

// Input fields
const nameInput = document.getElementById('agent-name');
const roleInput = document.getElementById('agent-role');
const abilityInput = document.getElementById('agent-ability');
const descInput = document.getElementById('agent-desc');
const imgInput = document.getElementById('agent-img');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadAgents();
    renderAgents(agents);
    setupEventListeners();
});

// --- Data Management ---

// Estructura del objeto Agente
function createAgentObject(name, role, ability, desc, img) {
    return {
        id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
        name: name.trim(),
        role: role,
        ability: ability.trim(),
        description: desc.trim(),
        imageUrl: img.trim(),
        createdAt: new Date().toISOString()
    };
}

function loadAgents() {
    const saved = localStorage.getItem('valorantAgents');
    if (saved) {
        try {
            agents = JSON.parse(saved);
            if (!Array.isArray(agents) || agents.length === 0) {
                initializeDefaultAgents();
            }
        } catch (e) {
            console.error("Error parsing local storage data", e);
            initializeDefaultAgents();
        }
    } else {
        initializeDefaultAgents();
    }
}

function initializeDefaultAgents() {
    agents = [
        createAgentObject('Jett', 'Duelist', 'Tormenta de Cuchillas', 'Proviene de Corea del Sur, Jett es una duelista ágil y evasiva que toma riesgos que nadie más puede.', 'https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/displayicon.png'),
        createAgentObject('Phoenix', 'Duelist', 'Cenizas', 'El poder estelar de Phoenix se manifiesta en su estilo de combate, incendiando el campo de batalla.', 'https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/displayicon.png'),
        createAgentObject('Sage', 'Sentinel', 'Resurrección', 'El pilar de China. Sage aporta seguridad para sí misma y para su equipo dondequiera que vaya.', 'https://media.valorant-api.com/agents/569fdd95-4d10-43ab-ca70-79becc718b46/displayicon.png'),
        createAgentObject('Sova', 'Initiator', 'Furia del Cazador', 'Nacido bajo el invierno de la tundra rusa, Sova rastrea y elimina a sus enemigos.', 'https://media.valorant-api.com/agents/320b2a48-4d9b-a075-30f1-1f93a9b638fa/displayicon.png'),
        createAgentObject('Omen', 'Controller', 'Desde las Sombras', 'Omen es un fantasma de recuerdos oscuros que caza en las sombras cegando enemigos.', 'https://media.valorant-api.com/agents/8e253930-4c05-31dd-1b6c-968525494517/displayicon.png')
    ];
    saveAgents();
}

function saveAgents() {
    localStorage.setItem('valorantAgents', JSON.stringify(agents));
    updateCounter();
}

// --- Validation ---

// Validaciones del formulario
function validateForm() {
    let isValid = true;

    // Clear previous errors
    document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');

    // Name validation
    const nameRegex = /^[a-zA-Z0-9\s\-_]{2,30}$/;
    if (!nameRegex.test(nameInput.value.trim())) {
        document.getElementById('error-name').textContent = 'El nombre debe tener entre 2 y 30 caracteres válidos.';
        isValid = false;
    }

    if (!roleInput.value) {
        document.getElementById('error-role').textContent = 'Selecciona un rol válido.';
        isValid = false;
    }

    if (abilityInput.value.trim().length < 3) {
        document.getElementById('error-ability').textContent = 'La habilidad debe tener al menos 3 caracteres.';
        isValid = false;
    }

    if (descInput.value.trim().length < 10) {
        document.getElementById('error-desc').textContent = 'La descripción debe tener al menos 10 caracteres.';
        isValid = false;
    }

    // URL validation
    const urlRegex = /^https?:\/\/.+/i;
    if (!urlRegex.test(imgInput.value.trim())) {
        document.getElementById('error-img').textContent = 'Ingresa una URL válida que comience con http:// o https://';
        isValid = false;
    }

    return isValid;
}

// --- DOM Manipulation & Security ---

// Función helper para crear elementos del DOM de forma segura (prevención de XSS)
function createElementSafe(tag, className, textContent = null, attributes = {}) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent) el.textContent = textContent;

    for (const [key, value] of Object.entries(attributes)) {
        el.setAttribute(key, value);
    }
    return el;
}

function renderAgents(agentsToRender) {
    // Limpiar el grid de forma segura
    while (grid.firstChild) {
        grid.removeChild(grid.firstChild);
    }

    if (agentsToRender.length === 0) {
        emptyState.classList.remove('hidden');
    } else {
        emptyState.classList.add('hidden');

        agentsToRender.forEach(agent => {
            const card = createElementSafe('div', 'agent-card');
            card.id = `agent-${agent.id}`;

            const imgContainer = createElementSafe('div', 'card-img-container');
            const img = createElementSafe('img', 'card-img', null, {
                src: agent.imageUrl || fallbackAgentImageUrl,
                alt: `Imagen de ${agent.name}`,
                loading: 'lazy'
            });
            img.addEventListener('error', () => {
                if (img.src !== fallbackAgentImageUrl) {
                    img.src = fallbackAgentImageUrl;
                    img.alt = `Imagen no disponible de ${agent.name}`;
                }
            });
            const roleBadge = createElementSafe('span', 'card-role-badge', agent.role);

            imgContainer.appendChild(img);
            imgContainer.appendChild(roleBadge);

            const content = createElementSafe('div', 'card-content');
            const title = createElementSafe('h3', 'card-title', agent.name);
            const ability = createElementSafe('p', 'card-ability', `Ult: ${agent.ability}`);
            const desc = createElementSafe('p', 'card-desc', agent.description);

            const actions = createElementSafe('div', 'card-actions');
            const editBtn = createElementSafe('button', 'btn-icon', 'Editar');
            editBtn.addEventListener('click', () => loadAgentIntoForm(agent.id));

            const deleteBtn = createElementSafe('button', 'btn-icon delete', 'Eliminar');
            deleteBtn.addEventListener('click', () => deleteAgent(agent.id));

            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);

            content.appendChild(title);
            content.appendChild(ability);
            content.appendChild(desc);
            content.appendChild(actions);

            card.appendChild(imgContainer);
            card.appendChild(content);

            grid.appendChild(card);
        });
    }

    updateCounter();
}

function updateCounter() {
    countDisplay.textContent = agents.length;
}

// --- CRUD Operations ---

function handleFormSubmit(e) {
    e.preventDefault();

    if (!validateForm()) return;

    if (editingId) {
        const index = agents.findIndex(a => a.id === editingId);
        if (index !== -1) {
            agents[index].name = nameInput.value.trim();
            agents[index].role = roleInput.value;
            agents[index].ability = abilityInput.value.trim();
            agents[index].description = descInput.value.trim();
            agents[index].imageUrl = imgInput.value.trim();
        }
        resetFormState();
    } else {
        const newAgent = createAgentObject(
            nameInput.value,
            roleInput.value,
            abilityInput.value,
            descInput.value,
            imgInput.value
        );
        agents.push(newAgent);
    }

    saveAgents();
    applyFilters();
    form.reset();
}

function deleteAgent(id) {
    if (confirm('¿Estás seguro de que deseas eliminar este agente?')) {
        agents = agents.filter(a => a.id !== id);
        saveAgents();
        applyFilters();

        if (editingId === id) {
            resetFormState();
            form.reset();
        }
    }
}

function loadAgentIntoForm(id) {
    const agent = agents.find(a => a.id === id);
    if (!agent) return;

    editingId = id;
    nameInput.value = agent.name;
    roleInput.value = agent.role;
    abilityInput.value = agent.ability;
    descInput.value = agent.description;
    imgInput.value = agent.imageUrl;

    formTitle.textContent = 'EDITAR AGENTE';
    submitBtn.textContent = 'ACTUALIZAR';
    cancelBtn.classList.remove('hidden');

    document.querySelector('.sidebar').scrollIntoView({ behavior: 'smooth' });
}

function resetFormState() {
    editingId = null;
    formTitle.textContent = 'RECLUTAR AGENTE';
    submitBtn.textContent = 'REGISTRAR';
    cancelBtn.classList.add('hidden');
}

// --- Feature Functions ---

function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    const roleVal = roleFilter.value;

    const filtered = agents.filter(agent => {
        const matchesSearch = agent.name.toLowerCase().includes(searchTerm) ||
            agent.ability.toLowerCase().includes(searchTerm);
        const matchesRole = roleVal === 'All' || agent.role === roleVal;
        return matchesSearch && matchesRole;
    });

    renderAgents(filtered);
}

function selectRandomAgent() {
    if (agents.length === 0) return;

    document.querySelectorAll('.agent-card').forEach(c => c.classList.remove('highlight'));

    const randomIndex = Math.floor(Math.random() * agents.length);
    const randomAgent = agents[randomIndex];

    searchInput.value = '';
    roleFilter.value = 'All';
    renderAgents(agents);

    setTimeout(() => {
        const card = document.getElementById(`agent-${randomAgent.id}`);
        if (card) {
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
            card.classList.add('highlight');
            setTimeout(() => card.classList.remove('highlight'), 3000);
        }
    }, 100);
}

// --- Event Listeners ---

function setupEventListeners() {
    form.addEventListener('submit', handleFormSubmit);

    cancelBtn.addEventListener('click', () => {
        resetFormState();
        form.reset();
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
    });

    searchInput.addEventListener('input', applyFilters);
    roleFilter.addEventListener('change', applyFilters);
    randomBtn.addEventListener('click', selectRandomAgent);
}