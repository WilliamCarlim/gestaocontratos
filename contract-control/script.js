// ============================================
// CONTROLE DE CONTRATOS
// Sistema completo de gestão de contratos com Supabase
// Fallback automático para localStorage se Supabase não estiver configurado
// ============================================

// ============================================
// VARIÁVEIS GLOBAIS E ELEMENTOS DOM
// ============================================

// Elementos do formulário
const contractForm = document.getElementById('contractForm');
const contractType = document.getElementById('contractType');
const contractName = document.getElementById('contractName');
const startDate = document.getElementById('startDate');
const endDate = document.getElementById('endDate');
const directorate = document.getElementById('directorate');
const manager = document.getElementById('manager');
const contractDescription = document.getElementById('contractDescription');
const saveContractBtn = document.getElementById('saveContractBtn');
const cancelContractBtn = document.getElementById('cancelContractBtn');

// Elementos de cadastros auxiliares
const toggleAuxiliary = document.getElementById('toggleAuxiliary');
const auxiliaryContent = document.getElementById('auxiliaryContent');
const contractTypeInput = document.getElementById('contractTypeInput');
const addContractTypeBtn = document.getElementById('addContractTypeBtn');
const cancelContractTypeBtn = document.getElementById('cancelContractTypeBtn');
const contractTypesList = document.getElementById('contractTypesList');
const directorateInput = document.getElementById('directorateInput');
const addDirectorateBtn = document.getElementById('addDirectorateBtn');
const cancelDirectorateBtn = document.getElementById('cancelDirectorateBtn');
const directoratesList = document.getElementById('directoratesList');
const managerNameInput = document.getElementById('managerNameInput');
const managerEmailInput = document.getElementById('managerEmailInput');
const managerPhoneInput = document.getElementById('managerPhoneInput');
const addManagerBtn = document.getElementById('addManagerBtn');
const cancelManagerBtn = document.getElementById('cancelManagerBtn');
const managersList = document.getElementById('managersList');

// Elementos de listagem
const contractsList = document.getElementById('contractsList');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');

// Estatísticas
const activeContractsCount = document.getElementById('activeContractsCount');
const totalContractsCount = document.getElementById('totalContractsCount');
const expiringContractsCount = document.getElementById('expiringContractsCount');
const expiredContractsCount = document.getElementById('expiredContractsCount');
const lastMonthContractsCount = document.getElementById('lastMonthContractsCount');
const renewedContractsCount = document.getElementById('renewedContractsCount');
const cancelledContractsCount = document.getElementById('cancelledContractsCount');

// Tema
const themeToggle = document.getElementById('themeToggle');

// Arrays de dados
let contracts = [];
let contractTypes = [];
let directorates = [];
let managers = [];

// Estado
let currentFilter = 'all';
let editingContractId = null;
let editingContractTypeId = null;
let editingDirectorateId = null;
let editingManagerId = null;

// Cliente Supabase
let supabaseClient = null;
let useSupabase = false;
let realtimeSubscription = null;

// Chaves de armazenamento
const THEME_STORAGE_KEY = 'contract_control_theme';
const STORAGE_KEYS = {
    contracts: 'contract_control_contracts',
    contractTypes: 'contract_control_types',
    directorates: 'contract_control_directorates',
    managers: 'contract_control_managers'
};

// ============================================
// INICIALIZAÇÃO DO SUPABASE
// ============================================

function initSupabase() {
    try {
        if (typeof SUPABASE_CONFIG !== 'undefined' && 
            SUPABASE_CONFIG.url && 
            SUPABASE_CONFIG.url !== 'SUA_URL_DO_SUPABASE_AQUI' &&
            SUPABASE_CONFIG.anonKey && 
            SUPABASE_CONFIG.anonKey !== 'SUA_CHAVE_ANON_AQUI') {
            
            if (typeof supabase !== 'undefined' && supabase.createClient) {
                supabaseClient = supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
                useSupabase = true;
                console.log('✅ Supabase conectado com sucesso!');
                return true;
            } else {
                console.warn('⚠️ Biblioteca do Supabase não carregada. Usando localStorage.');
            }
        } else {
            console.warn('⚠️ Supabase não configurado. Usando localStorage.');
        }
    } catch (error) {
        console.error('❌ Erro ao inicializar Supabase:', error);
    }
    return false;
}

// ============================================
// FUNÇÕES DE PERSISTÊNCIA - CONTRATOS
// ============================================

async function loadContracts() {
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('contracts')
                .select(`
                    *,
                    contract_types:contract_type_id(name),
                    directorates:directorate_id(name),
                    managers:manager_id(name, email, phone)
                `)
                .order('created_at', { ascending: false });
            
            if (error) throw error;
            
            contracts = (data || []).map(contract => ({
                id: contract.id,
                contractTypeId: contract.contract_type_id,
                contractTypeName: contract.contract_types?.name || '',
                name: contract.name,
                startDate: contract.start_date,
                endDate: contract.end_date,
                directorateId: contract.directorate_id,
                directorateName: contract.directorates?.name || '',
                managerId: contract.manager_id,
                managerName: contract.managers?.name || '',
                managerEmail: contract.managers?.email || '',
                managerPhone: contract.managers?.phone || '',
                description: contract.description || '',
                status: contract.status || 'active',
                createdAt: contract.created_at
            }));
            
            console.log('✅ Contratos carregados do Supabase:', contracts.length);
            renderContracts();
        } catch (error) {
            console.error('❌ Erro ao carregar contratos:', error);
            loadContractsLocalStorage();
        }
    } else {
        loadContractsLocalStorage();
    }
}

function loadContractsLocalStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.contracts);
        contracts = stored ? JSON.parse(stored) : [];
        renderContracts();
    } catch (error) {
        console.error('Erro ao carregar contratos do localStorage:', error);
        contracts = [];
    }
}

async function saveContract(contract) {
    if (useSupabase && supabaseClient) {
        try {
            const contractData = {
                contract_type_id: contract.contractTypeId,
                name: contract.name,
                start_date: contract.startDate,
                end_date: contract.endDate,
                directorate_id: contract.directorateId,
                manager_id: contract.managerId,
                description: contract.description || null,
                status: contract.status || 'active'
            };
            
            if (editingContractId) {
                contractData.id = editingContractId;
                const { error } = await supabaseClient
                    .from('contracts')
                    .update(contractData)
                    .eq('id', editingContractId);
                if (error) throw error;
            } else {
                const { error } = await supabaseClient
                    .from('contracts')
                    .insert([contractData]);
                if (error) throw error;
            }
            
            await loadContracts();
            return true;
        } catch (error) {
            console.error('Erro ao salvar contrato:', error);
            alert('Erro ao salvar contrato. Verifique o console.');
            return false;
        }
    } else {
        if (editingContractId) {
            const index = contracts.findIndex(c => c.id === editingContractId);
            if (index !== -1) {
                contracts[index] = { ...contract, id: editingContractId };
            }
        } else {
            contract.id = Date.now();
            contracts.push(contract);
        }
        saveContractsLocalStorage();
        renderContracts();
        return true;
    }
}

function saveContractsLocalStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.contracts, JSON.stringify(contracts));
    } catch (error) {
        console.error('Erro ao salvar contratos:', error);
    }
}

async function deleteContract(id) {
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('contracts')
                .delete()
                .eq('id', id);
            if (error) throw error;
            await loadContracts();
        } catch (error) {
            console.error('Erro ao excluir contrato:', error);
            alert('Erro ao excluir contrato.');
        }
    } else {
        contracts = contracts.filter(c => c.id !== id);
        saveContractsLocalStorage();
        renderContracts();
    }
}

async function markAsRenewed(id) {
    if (!confirm('Deseja marcar este contrato como renovado? Ele será removido das listas de ativos, próximos a vencer e mês final.')) {
        return;
    }
    
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('contracts')
                .update({ status: 'renewed' })
                .eq('id', id);
            if (error) throw error;
            await loadContracts();
            showNotification('✅ Contrato marcado como renovado!');
        } catch (error) {
            console.error('Erro ao marcar como renovado:', error);
            alert('Erro ao marcar contrato como renovado.');
        }
    } else {
        const contract = contracts.find(c => c.id === id);
        if (contract) {
            contract.status = 'renewed';
            saveContractsLocalStorage();
            renderContracts();
            showNotification('✅ Contrato marcado como renovado!');
        }
    }
}

async function markAsCancelled(id) {
    if (!confirm('Deseja marcar este contrato como cancelado? Ele será removido das listas de ativos, próximos a vencer e mês final.')) {
        return;
    }
    
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('contracts')
                .update({ status: 'cancelled' })
                .eq('id', id);
            if (error) throw error;
            await loadContracts();
            showNotification('✅ Contrato marcado como cancelado!');
        } catch (error) {
            console.error('Erro ao marcar como cancelado:', error);
            alert('Erro ao marcar contrato como cancelado.');
        }
    } else {
        const contract = contracts.find(c => c.id === id);
        if (contract) {
            contract.status = 'cancelled';
            saveContractsLocalStorage();
            renderContracts();
            showNotification('✅ Contrato marcado como cancelado!');
        }
    }
}

// ============================================
// FUNÇÕES DE PERSISTÊNCIA - CADASTROS AUXILIARES
// ============================================

async function loadContractTypes() {
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('contract_types')
                .select('*')
                .order('name');
            if (error) throw error;
            contractTypes = data || [];
            renderContractTypes();
            updateContractTypeSelect();
        } catch (error) {
            console.error('Erro ao carregar tipos:', error);
            loadContractTypesLocalStorage();
        }
    } else {
        loadContractTypesLocalStorage();
    }
}

function loadContractTypesLocalStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.contractTypes);
        contractTypes = stored ? JSON.parse(stored) : [];
        renderContractTypes();
        updateContractTypeSelect();
    } catch (error) {
        contractTypes = [];
    }
}

async function addContractType(name) {
    if (!name.trim()) return;
    
    // Se estiver editando, atualiza
    if (editingContractTypeId) {
        await updateContractType(editingContractTypeId, name.trim());
        return;
    }
    
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('contract_types')
                .insert([{ name: name.trim() }])
                .select();
            if (error) throw error;
            await loadContractTypes();
        } catch (error) {
            console.error('Erro ao adicionar tipo:', error);
            alert('Erro ao adicionar tipo de contrato.');
        }
    } else {
        const newType = { id: Date.now(), name: name.trim() };
        contractTypes.push(newType);
        saveContractTypesLocalStorage();
        renderContractTypes();
        updateContractTypeSelect();
    }
    contractTypeInput.value = '';
    editingContractTypeId = null;
    addContractTypeBtn.textContent = '+ Adicionar';
    cancelContractTypeBtn.style.display = 'none';
}

async function updateContractType(id, name) {
    if (!name.trim()) return;
    
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('contract_types')
                .update({ name: name.trim() })
                .eq('id', id);
            if (error) throw error;
            await loadContractTypes();
        } catch (error) {
            console.error('Erro ao atualizar tipo:', error);
            alert('Erro ao atualizar tipo de contrato.');
            return;
        }
    } else {
        const index = contractTypes.findIndex(t => t.id === id);
        if (index !== -1) {
            contractTypes[index].name = name.trim();
            saveContractTypesLocalStorage();
            renderContractTypes();
            updateContractTypeSelect();
        }
    }
    contractTypeInput.value = '';
    editingContractTypeId = null;
    addContractTypeBtn.textContent = '+ Adicionar';
    cancelContractTypeBtn.style.display = 'none';
}

function editContractType(id) {
    const type = contractTypes.find(t => t.id === id);
    if (!type) return;
    
    editingContractTypeId = id;
    contractTypeInput.value = type.name;
    addContractTypeBtn.textContent = '💾 Salvar';
    cancelContractTypeBtn.style.display = 'block';
    contractTypeInput.focus();
}

function cancelEditContractType() {
    editingContractTypeId = null;
    contractTypeInput.value = '';
    addContractTypeBtn.textContent = '+ Adicionar';
    cancelContractTypeBtn.style.display = 'none';
}

function saveContractTypesLocalStorage() {
    localStorage.setItem(STORAGE_KEYS.contractTypes, JSON.stringify(contractTypes));
}

async function deleteContractType(id) {
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('contract_types')
                .delete()
                .eq('id', id);
            if (error) throw error;
            await loadContractTypes();
        } catch (error) {
            console.error('Erro ao excluir tipo:', error);
        }
    } else {
        contractTypes = contractTypes.filter(t => t.id !== id);
        saveContractTypesLocalStorage();
        renderContractTypes();
        updateContractTypeSelect();
    }
}

// Similar para directorates e managers...
async function loadDirectorates() {
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('directorates')
                .select('*')
                .order('name');
            if (error) throw error;
            directorates = data || [];
            renderDirectorates();
            updateDirectorateSelect();
        } catch (error) {
            loadDirectoratesLocalStorage();
        }
    } else {
        loadDirectoratesLocalStorage();
    }
}

function loadDirectoratesLocalStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.directorates);
        directorates = stored ? JSON.parse(stored) : [];
        renderDirectorates();
        updateDirectorateSelect();
    } catch (error) {
        directorates = [];
    }
}

async function addDirectorate(name) {
    if (!name.trim()) return;
    
    // Se estiver editando, atualiza
    if (editingDirectorateId) {
        await updateDirectorate(editingDirectorateId, name.trim());
        return;
    }
    
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('directorates')
                .insert([{ name: name.trim() }])
                .select();
            if (error) throw error;
            await loadDirectorates();
        } catch (error) {
            console.error('Erro ao adicionar diretoria:', error);
        }
    } else {
        directorates.push({ id: Date.now(), name: name.trim() });
        saveDirectoratesLocalStorage();
        renderDirectorates();
        updateDirectorateSelect();
    }
    directorateInput.value = '';
    editingDirectorateId = null;
    addDirectorateBtn.textContent = '+ Adicionar';
    cancelDirectorateBtn.style.display = 'none';
}

async function updateDirectorate(id, name) {
    if (!name.trim()) return;
    
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('directorates')
                .update({ name: name.trim() })
                .eq('id', id);
            if (error) throw error;
            await loadDirectorates();
        } catch (error) {
            console.error('Erro ao atualizar diretoria:', error);
            alert('Erro ao atualizar diretoria.');
            return;
        }
    } else {
        const index = directorates.findIndex(d => d.id === id);
        if (index !== -1) {
            directorates[index].name = name.trim();
            saveDirectoratesLocalStorage();
            renderDirectorates();
            updateDirectorateSelect();
        }
    }
    directorateInput.value = '';
    editingDirectorateId = null;
    addDirectorateBtn.textContent = '+ Adicionar';
    cancelDirectorateBtn.style.display = 'none';
}

function editDirectorate(id) {
    const dir = directorates.find(d => d.id === id);
    if (!dir) return;
    
    editingDirectorateId = id;
    directorateInput.value = dir.name;
    addDirectorateBtn.textContent = '💾 Salvar';
    cancelDirectorateBtn.style.display = 'block';
    directorateInput.focus();
}

function cancelEditDirectorate() {
    editingDirectorateId = null;
    directorateInput.value = '';
    addDirectorateBtn.textContent = '+ Adicionar';
    cancelDirectorateBtn.style.display = 'none';
}

function saveDirectoratesLocalStorage() {
    localStorage.setItem(STORAGE_KEYS.directorates, JSON.stringify(directorates));
}

async function deleteDirectorate(id) {
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('directorates')
                .delete()
                .eq('id', id);
            if (error) throw error;
            await loadDirectorates();
        } catch (error) {
            console.error('Erro ao excluir diretoria:', error);
        }
    } else {
        directorates = directorates.filter(d => d.id !== id);
        saveDirectoratesLocalStorage();
        renderDirectorates();
        updateDirectorateSelect();
    }
}

async function loadManagers() {
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('managers')
                .select('*')
                .order('name');
            if (error) throw error;
            managers = data || [];
            renderManagers();
            updateManagerSelect();
        } catch (error) {
            loadManagersLocalStorage();
        }
    } else {
        loadManagersLocalStorage();
    }
}

function loadManagersLocalStorage() {
    try {
        const stored = localStorage.getItem(STORAGE_KEYS.managers);
        managers = stored ? JSON.parse(stored) : [];
        renderManagers();
        updateManagerSelect();
    } catch (error) {
        managers = [];
    }
}

async function addManager(name, email, phone) {
    if (!name.trim()) return;
    
    // Se estiver editando, atualiza
    if (editingManagerId) {
        await updateManager(editingManagerId, name.trim(), email?.trim(), phone?.trim());
        return;
    }
    
    if (useSupabase && supabaseClient) {
        try {
            const { data, error } = await supabaseClient
                .from('managers')
                .insert([{ 
                    name: name.trim(),
                    email: email?.trim() || null,
                    phone: phone?.trim() || null
                }])
                .select();
            if (error) throw error;
            await loadManagers();
        } catch (error) {
            console.error('Erro ao adicionar gestor:', error);
        }
    } else {
        managers.push({ 
            id: Date.now(), 
            name: name.trim(),
            email: email?.trim() || '',
            phone: phone?.trim() || ''
        });
        saveManagersLocalStorage();
        renderManagers();
        updateManagerSelect();
    }
    managerNameInput.value = '';
    managerEmailInput.value = '';
    managerPhoneInput.value = '';
    editingManagerId = null;
    addManagerBtn.textContent = '+ Adicionar';
    cancelManagerBtn.style.display = 'none';
}

async function updateManager(id, name, email, phone) {
    if (!name.trim()) return;
    
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('managers')
                .update({ 
                    name: name.trim(),
                    email: email?.trim() || null,
                    phone: phone?.trim() || null
                })
                .eq('id', id);
            if (error) throw error;
            await loadManagers();
        } catch (error) {
            console.error('Erro ao atualizar gestor:', error);
            alert('Erro ao atualizar gestor.');
            return;
        }
    } else {
        const index = managers.findIndex(m => m.id === id);
        if (index !== -1) {
            managers[index].name = name.trim();
            managers[index].email = email?.trim() || '';
            managers[index].phone = phone?.trim() || '';
            saveManagersLocalStorage();
            renderManagers();
            updateManagerSelect();
        }
    }
    managerNameInput.value = '';
    managerEmailInput.value = '';
    managerPhoneInput.value = '';
    editingManagerId = null;
    addManagerBtn.textContent = '+ Adicionar';
    cancelManagerBtn.style.display = 'none';
}

function editManager(id) {
    const mgr = managers.find(m => m.id === id);
    if (!mgr) return;
    
    editingManagerId = id;
    managerNameInput.value = mgr.name || '';
    managerEmailInput.value = mgr.email || '';
    managerPhoneInput.value = mgr.phone || '';
    addManagerBtn.textContent = '💾 Salvar';
    cancelManagerBtn.style.display = 'block';
    managerNameInput.focus();
}

function cancelEditManager() {
    editingManagerId = null;
    managerNameInput.value = '';
    managerEmailInput.value = '';
    managerPhoneInput.value = '';
    addManagerBtn.textContent = '+ Adicionar';
    cancelManagerBtn.style.display = 'none';
}

function saveManagersLocalStorage() {
    localStorage.setItem(STORAGE_KEYS.managers, JSON.stringify(managers));
}

async function deleteManager(id) {
    if (useSupabase && supabaseClient) {
        try {
            const { error } = await supabaseClient
                .from('managers')
                .delete()
                .eq('id', id);
            if (error) throw error;
            await loadManagers();
        } catch (error) {
            console.error('Erro ao excluir gestor:', error);
        }
    } else {
        managers = managers.filter(m => m.id !== id);
        saveManagersLocalStorage();
        renderManagers();
        updateManagerSelect();
    }
}

// ============================================
// FUNÇÕES DE RENDERIZAÇÃO
// ============================================

function renderContractTypes() {
    contractTypesList.innerHTML = '';
    contractTypes.forEach(type => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${type.name}</span>
            <div class="auxiliary-item-actions">
                <button class="btn-edit-small" onclick="editContractType(${type.id})" title="Editar">✏️</button>
                <button class="btn-delete-small" onclick="deleteContractType(${type.id})" title="Excluir">×</button>
            </div>
        `;
        contractTypesList.appendChild(li);
    });
}

function renderDirectorates() {
    directoratesList.innerHTML = '';
    directorates.forEach(dir => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${dir.name}</span>
            <div class="auxiliary-item-actions">
                <button class="btn-edit-small" onclick="editDirectorate(${dir.id})" title="Editar">✏️</button>
                <button class="btn-delete-small" onclick="deleteDirectorate(${dir.id})" title="Excluir">×</button>
            </div>
        `;
        directoratesList.appendChild(li);
    });
}

function renderManagers() {
    managersList.innerHTML = '';
    managers.forEach(mgr => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${mgr.name}${mgr.email ? ` (${mgr.email})` : ''}</span>
            <div class="auxiliary-item-actions">
                <button class="btn-edit-small" onclick="editManager(${mgr.id})" title="Editar">✏️</button>
                <button class="btn-delete-small" onclick="deleteManager(${mgr.id})" title="Excluir">×</button>
            </div>
        `;
        managersList.appendChild(li);
    });
}

function updateContractTypeSelect() {
    contractType.innerHTML = '<option value="">Selecione um tipo...</option>';
    contractTypes.forEach(type => {
        const option = document.createElement('option');
        option.value = type.id;
        option.textContent = type.name;
        contractType.appendChild(option);
    });
}

function updateDirectorateSelect() {
    directorate.innerHTML = '<option value="">Selecione uma diretoria...</option>';
    directorates.forEach(dir => {
        const option = document.createElement('option');
        option.value = dir.id;
        option.textContent = dir.name;
        directorate.appendChild(option);
    });
}

function updateManagerSelect() {
    manager.innerHTML = '<option value="">Selecione um gestor...</option>';
    managers.forEach(mgr => {
        const option = document.createElement('option');
        option.value = mgr.id;
        option.textContent = mgr.name;
        manager.appendChild(option);
    });
}

function getContractStatus(contract) {
    // Verificar status do banco primeiro
    if (contract.status === 'renewed') return 'renewed';
    if (contract.status === 'cancelled') return 'cancelled';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(contract.endDate);
    endDate.setHours(0, 0, 0, 0);
    
    if (endDate < today) return 'expired';
    
    const daysUntilExpiry = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
    
    // Último mês: 30 dias ou menos
    if (daysUntilExpiry <= 30) return 'lastMonth';
    
    // Próximo a vencer: 90 dias ou menos (mas mais de 30)
    if (daysUntilExpiry <= 90) return 'expiring';
    
    return 'active';
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
}

function renderContracts() {
    const filtered = getFilteredContracts();
    
    contractsList.innerHTML = '';
    
    if (filtered.length === 0) {
        emptyState.classList.add('show');
        contractsList.style.display = 'none';
    } else {
        emptyState.classList.remove('show');
        contractsList.style.display = 'block';
        
        filtered.forEach(contract => {
            const status = getContractStatus(contract);
            const card = document.createElement('div');
            card.className = `contract-card ${status}`;
            card.innerHTML = `
                <div class="contract-header">
                    <div>
                        <div class="contract-title">${contract.name}</div>
                        <span class="contract-type">${contract.contractTypeName || 'Sem tipo'}</span>
                    </div>
                    <div class="contract-actions">
                        ${status !== 'renewed' && status !== 'cancelled' ? `<button class="btn-renew" onclick="markAsRenewed(${contract.id})">🔄 Renovar</button>` : ''}
                        ${status !== 'cancelled' && status !== 'renewed' ? `<button class="btn-cancel-contract" onclick="markAsCancelled(${contract.id})">❌ Cancelar</button>` : ''}
                        <button class="btn-edit" onclick="editContract(${contract.id})">✏️ Editar</button>
                        <button class="btn-delete" onclick="deleteContract(${contract.id})">🗑️ Excluir</button>
                    </div>
                </div>
                <div class="contract-details">
                    <div class="contract-detail">
                        <span class="contract-detail-label">Data de Início</span>
                        <span class="contract-detail-value">${formatDate(contract.startDate)}</span>
                    </div>
                    <div class="contract-detail">
                        <span class="contract-detail-label">Data de Vencimento</span>
                        <span class="contract-detail-value">${formatDate(contract.endDate)}</span>
                    </div>
                    <div class="contract-detail">
                        <span class="contract-detail-label">Diretoria</span>
                        <span class="contract-detail-value">${contract.directorateName || 'Não definida'}</span>
                    </div>
                    <div class="contract-detail">
                        <span class="contract-detail-label">Gestor</span>
                        <span class="contract-detail-value">${contract.managerName || 'Não definido'}</span>
                    </div>
                </div>
                ${contract.description ? `<div style="margin-top: 0.5rem; color: var(--text-secondary); font-size: 0.9rem;">${contract.description}</div>` : ''}
                <span class="contract-status ${status}">${getStatusLabel(status)}</span>
            `;
            contractsList.appendChild(card);
        });
    }
    
    updateStats();
}

function getStatusLabel(status) {
    const labels = {
        active: 'Ativo',
        expiring: 'Próximo a Vencer',
        lastMonth: '⚠️ Mês Final',
        expired: 'Vencido',
        cancelled: 'Cancelado',
        renewed: '🔄 Renovado'
    };
    return labels[status] || status;
}

function getFilteredContracts() {
    let filtered = [...contracts];
    
    // Aplicar filtro
    if (currentFilter !== 'all') {
        filtered = filtered.filter(contract => {
            // Para renovados e cancelados, verificar o status do banco diretamente
            if (currentFilter === 'renewed') {
                return contract.status === 'renewed';
            }
            if (currentFilter === 'cancelled') {
                return contract.status === 'cancelled';
            }
            // Para outros filtros, usar getContractStatus (que ignora renovados e cancelados)
            const status = getContractStatus(contract);
            return status === currentFilter;
        });
    }
    
    // Aplicar busca
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
        filtered = filtered.filter(contract => 
            contract.name.toLowerCase().includes(searchTerm) ||
            (contract.contractTypeName && contract.contractTypeName.toLowerCase().includes(searchTerm)) ||
            (contract.directorateName && contract.directorateName.toLowerCase().includes(searchTerm)) ||
            (contract.managerName && contract.managerName.toLowerCase().includes(searchTerm))
        );
    }
    
    return filtered;
}

function updateStats() {
    // Filtrar contratos renovados e cancelados das estatísticas principais
    const nonRenewedOrCancelled = contracts.filter(c => 
        c.status !== 'renewed' && c.status !== 'cancelled'
    );
    
    const active = nonRenewedOrCancelled.filter(c => getContractStatus(c) === 'active').length;
    const expiring = nonRenewedOrCancelled.filter(c => getContractStatus(c) === 'expiring').length;
    const expired = nonRenewedOrCancelled.filter(c => getContractStatus(c) === 'expired').length;
    const lastMonth = nonRenewedOrCancelled.filter(c => getContractStatus(c) === 'lastMonth').length;
    const renewed = contracts.filter(c => c.status === 'renewed').length;
    const cancelled = contracts.filter(c => c.status === 'cancelled').length;
    
    activeContractsCount.textContent = active;
    totalContractsCount.textContent = contracts.length;
    expiringContractsCount.textContent = expiring;
    expiredContractsCount.textContent = expired;
    lastMonthContractsCount.textContent = lastMonth;
    renewedContractsCount.textContent = renewed;
    cancelledContractsCount.textContent = cancelled;
}

// ============================================
// FUNÇÕES DE FORMULÁRIO
// ============================================

function editContract(id) {
    const contract = contracts.find(c => c.id === id);
    if (!contract) return;
    
    editingContractId = id;
    contractType.value = contract.contractTypeId || '';
    contractName.value = contract.name;
    startDate.value = contract.startDate;
    endDate.value = contract.endDate;
    directorate.value = contract.directorateId || '';
    manager.value = contract.managerId || '';
    contractDescription.value = contract.description || '';
    
    saveContractBtn.innerHTML = '<span>💾</span> Atualizar Contrato';
    cancelContractBtn.style.display = 'block';
    
    contractForm.scrollIntoView({ behavior: 'smooth' });
}

function cancelEdit() {
    editingContractId = null;
    contractForm.reset();
    saveContractBtn.innerHTML = '<span>+</span> Salvar Contrato';
    cancelContractBtn.style.display = 'none';
}

// ============================================
// REALTIME
// ============================================

function setupRealtimeSubscription() {
    if (!useSupabase || !supabaseClient) return;
    
    try {
        if (realtimeSubscription) {
            supabaseClient.removeChannel(realtimeSubscription);
        }
        
        realtimeSubscription = supabaseClient
            .channel('contracts-changes')
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'contracts'
            }, (payload) => {
                console.log('🔄 Mudança detectada:', payload.eventType);
                loadContracts();
                if (payload.eventType === 'INSERT') {
                    showNotification('✨ Novo contrato adicionado!');
                }
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    console.log('✅ Realtime conectado!');
                }
            });
    } catch (error) {
        console.error('Erro ao configurar Realtime:', error);
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideInRight 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// TEMA
// ============================================

function loadTheme() {
    const theme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeIcon();
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const theme = document.documentElement.getAttribute('data-theme');
    themeToggle.querySelector('.theme-icon').textContent = theme === 'dark' ? '☀️' : '🌙';
}

// ============================================
// EVENT LISTENERS
// ============================================

contractForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Preservar o status original se estiver editando
    let contractStatus = 'active';
    if (editingContractId) {
        const existingContract = contracts.find(c => c.id === editingContractId);
        if (existingContract) {
            contractStatus = existingContract.status || 'active';
        }
    }
    
    const contract = {
        contractTypeId: parseInt(contractType.value),
        name: contractName.value.trim(),
        startDate: startDate.value,
        endDate: endDate.value,
        directorateId: parseInt(directorate.value),
        managerId: parseInt(manager.value),
        description: contractDescription.value.trim(),
        status: contractStatus
    };
    
    if (new Date(contract.endDate) < new Date(contract.startDate)) {
        alert('A data de vencimento deve ser posterior à data de início!');
        return;
    }
    
    const success = await saveContract(contract);
    if (success) {
        cancelEdit();
        contractForm.reset();
    }
});

cancelContractBtn.addEventListener('click', cancelEdit);

toggleAuxiliary.addEventListener('click', () => {
    const isVisible = auxiliaryContent.style.display !== 'none';
    auxiliaryContent.style.display = isVisible ? 'none' : 'grid';
    toggleAuxiliary.textContent = isVisible ? 'Mostrar' : 'Ocultar';
});

addContractTypeBtn.addEventListener('click', () => {
    addContractType(contractTypeInput.value);
});

addDirectorateBtn.addEventListener('click', () => {
    addDirectorate(directorateInput.value);
});

addManagerBtn.addEventListener('click', () => {
    addManager(managerNameInput.value, managerEmailInput.value, managerPhoneInput.value);
});

// Event listeners para botões de cancelar
cancelContractTypeBtn.addEventListener('click', cancelEditContractType);
cancelDirectorateBtn.addEventListener('click', cancelEditDirectorate);
cancelManagerBtn.addEventListener('click', cancelEditManager);

// Cancelar edição ao limpar campos
contractTypeInput.addEventListener('input', () => {
    if (!contractTypeInput.value.trim() && editingContractTypeId) {
        cancelEditContractType();
    }
});

directorateInput.addEventListener('input', () => {
    if (!directorateInput.value.trim() && editingDirectorateId) {
        cancelEditDirectorate();
    }
});

managerNameInput.addEventListener('input', () => {
    if (!managerNameInput.value.trim() && editingManagerId) {
        cancelEditManager();
    }
});

searchInput.addEventListener('input', () => {
    renderContracts();
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderContracts();
    });
});

themeToggle.addEventListener('click', toggleTheme);

// Permitir Enter nos inputs auxiliares
contractTypeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addContractType(contractTypeInput.value);
});
directorateInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addDirectorate(directorateInput.value);
});
managerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addManager(managerNameInput.value, managerEmailInput.value, managerPhoneInput.value);
});

// ============================================
// INICIALIZAÇÃO
// ============================================

async function init() {
    loadTheme();
    initSupabase();
    
    // Permitir datas retroativas (sem restrição de data mínima)
    // Isso permite cadastrar contratos já vigentes e futuros
    
    // Carregar dados
    await Promise.all([
        loadContractTypes(),
        loadDirectorates(),
        loadManagers(),
        loadContracts()
    ]);
    
    // Configurar Realtime
    if (useSupabase) {
        setupRealtimeSubscription();
    }
}

// Executar inicialização
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Adicionar animação CSS se não existir
if (!document.getElementById('notification-animations')) {
    const style = document.createElement('style');
    style.id = 'notification-animations';
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

