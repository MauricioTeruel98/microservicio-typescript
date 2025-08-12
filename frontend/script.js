// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Global state
let currentUser = null;
let currentProduct = null;
let authToken = localStorage.getItem('authToken');
let currentAuthUser = null;
let allProducts = []; // Para filtros

// DOM Elements
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');
const loading = document.getElementById('loading');
const toastContainer = document.getElementById('toast-container');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeAuth();
    setupAuthListeners();
    setupFilterListeners();
    
    if (authToken) {
        verifyToken();
    } else {
        showLoginButton();
    }
    
    setupFormListeners();
});

// Navigation
function initializeNavigation() {
    navButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tab = button.dataset.tab;
            switchTab(tab);
        });
    });
}

function switchTab(tabName) {
    // Update navigation buttons
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    // Update content sections
    contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === `${tabName}-section`) {
            section.classList.add('active');
        }
    });

    // Load data based on tab
    if (tabName === 'users' && currentAuthUser?.role === 'admin') {
        loadUsers();
    } else if (tabName === 'products' && currentAuthUser?.role === 'admin') {
        loadProducts();
    } else if (tabName === 'products-cards') {
        loadProductsForCards();
    }
}

// Role-based UI management
function updateUIForRole(role) {
    const adminNav = document.getElementById('admin-nav');
    const userNav = document.getElementById('user-nav');
    const userInfo = document.getElementById('user-info');
    const userRoleBadge = document.getElementById('user-role-badge');
    const userEmailDisplay = document.getElementById('user-email-display');

    if (role === 'admin') {
        adminNav.classList.remove('hidden');
        userNav.classList.add('hidden');
        userRoleBadge.textContent = 'ADMIN';
        userRoleBadge.className = 'role-badge admin';
    } else {
        adminNav.classList.add('hidden');
        userNav.classList.remove('hidden');
        userRoleBadge.textContent = 'USUARIO';
        userRoleBadge.className = 'role-badge user';
    }

    userInfo.classList.remove('hidden');
    userEmailDisplay.textContent = currentAuthUser?.email || '';
}

// Utility functions
function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = document.createElement('i');
    icon.className = getToastIcon(type);
    
    const text = document.createElement('span');
    text.textContent = message;
    
    toast.appendChild(icon);
    toast.appendChild(text);
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        toast.remove();
    }, 5000);
}

function getToastIcon(type) {
    switch (type) {
        case 'success': return 'fas fa-check-circle';
        case 'error': return 'fas fa-exclamation-circle';
        case 'warning': return 'fas fa-exclamation-triangle';
        default: return 'fas fa-info-circle';
    }
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatPrice(price) {
    return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: 'EUR'
    }).format(price);
}

function getStockClass(stock) {
    if (stock <= 5) return 'low';
    if (stock <= 15) return 'medium';
    return 'high';
}

// API Functions
async function apiRequest(endpoint, options = {}) {
    try {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        // Add auth token if available
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            headers,
            ...options
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Users Management (Admin Only)
async function loadUsers() {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden ver usuarios.', 'error');
        return;
    }

    try {
        showLoading();
        const users = await apiRequest('/users');
        displayUsers(users);
    } catch (error) {
        showToast(`Error al cargar usuarios: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

function displayUsers(users) {
    const tbody = document.getElementById('users-tbody');
    tbody.innerHTML = '';

    if (users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: #6c757d;">No hay usuarios registrados</td></tr>';
        return;
    }

    users.forEach(user => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.name}</td>
            <td>${user.email}</td>
            <td>${user.age} años</td>
            <td>${formatDate(user.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editUser('${user.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteUser('${user.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function createUser(userData) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden crear usuarios.', 'error');
        return;
    }

    try {
        const user = await apiRequest('/users', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        showToast('Usuario creado exitosamente', 'success');
        closeUserModal();
        loadUsers();
        return user;
    } catch (error) {
        showToast(`Error al crear usuario: ${error.message}`, 'error');
        throw error;
    }
}

async function updateUser(id, userData) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden editar usuarios.', 'error');
        return;
    }

    try {
        const user = await apiRequest(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData)
        });
        showToast('Usuario actualizado exitosamente', 'success');
        closeUserModal();
        loadUsers();
        return user;
    } catch (error) {
        showToast(`Error al actualizar usuario: ${error.message}`, 'error');
        throw error;
    }
}

async function deleteUser(id) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden eliminar usuarios.', 'error');
        return;
    }

    if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
        return;
    }

    try {
        await apiRequest(`/users/${id}`, {
            method: 'DELETE'
        });
        showToast('Usuario eliminado exitosamente', 'success');
        loadUsers();
    } catch (error) {
        showToast(`Error al eliminar usuario: ${error.message}`, 'error');
    }
}

// Products Management (Admin Only)
async function loadProducts() {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden ver la gestión de productos.', 'error');
        return;
    }

    try {
        showLoading();
        const products = await apiRequest('/products');
        displayProducts(products);
    } catch (error) {
        showToast(`Error al cargar productos: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

function displayProducts(products) {
    const tbody = document.getElementById('products-tbody');
    tbody.innerHTML = '';

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: #6c757d;">No hay productos registrados</td></tr>';
        return;
    }

    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td class="price">${formatPrice(product.price)}</td>
            <td>${product.category}</td>
            <td class="${getStockClass(product.stock)}">${product.stock}</td>
            <td>${product.description}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" onclick="deleteProduct('${product.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Products Cards (User View)
async function loadProductsForCards() {
    try {
        showLoading();
        const products = await apiRequest('/products');
        allProducts = products; // Store for filtering
        displayProductsCards(products);
        updateCategoryFilter(products);
    } catch (error) {
        showToast(`Error al cargar productos: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

function displayProductsCards(products) {
    const grid = document.getElementById('products-cards-grid');
    grid.innerHTML = '';

    if (products.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1 / -1; text-align: center; color: #6c757d; padding: 40px;">No hay productos disponibles</div>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-header">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">${formatPrice(product.price)}</p>
            </div>
            <span class="product-category">${product.category}</span>
            <p class="product-description">${product.description}</p>
            <div class="product-stock">
                <div class="stock-info">
                    <span class="stock-label">Stock:</span>
                    <span class="stock-value ${getStockClass(product.stock)}">${product.stock} unidades</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function updateCategoryFilter(products) {
    const categoryFilter = document.getElementById('category-filter');
    const categories = [...new Set(products.map(p => p.category))].sort();
    
    // Clear existing options except the first one
    categoryFilter.innerHTML = '<option value="">Todas las categorías</option>';
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

// Filter functionality
function setupFilterListeners() {
    const categoryFilter = document.getElementById('category-filter');
    const searchFilter = document.getElementById('search-filter');

    if (categoryFilter) {
        categoryFilter.addEventListener('change', applyFilters);
    }
    
    if (searchFilter) {
        searchFilter.addEventListener('input', applyFilters);
    }
}

function applyFilters() {
    const categoryFilter = document.getElementById('category-filter');
    const searchFilter = document.getElementById('search-filter');
    
    if (!allProducts.length) return;

    let filteredProducts = [...allProducts];

    // Apply category filter
    if (categoryFilter && categoryFilter.value) {
        filteredProducts = filteredProducts.filter(product => 
            product.category === categoryFilter.value
        );
    }

    // Apply search filter
    if (searchFilter && searchFilter.value.trim()) {
        const searchTerm = searchFilter.value.toLowerCase().trim();
        filteredProducts = filteredProducts.filter(product =>
            product.name.toLowerCase().includes(searchTerm) ||
            product.description.toLowerCase().includes(searchTerm) ||
            product.category.toLowerCase().includes(searchTerm)
        );
    }

    displayProductsCards(filteredProducts);
}

async function createProduct(productData) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden crear productos.', 'error');
        return;
    }

    try {
        const product = await apiRequest('/products', {
            method: 'POST',
            body: JSON.stringify(productData)
        });
        showToast('Producto creado exitosamente', 'success');
        closeProductModal();
        loadProducts();
        return product;
    } catch (error) {
        showToast(`Error al crear producto: ${error.message}`, 'error');
        throw error;
    }
}

async function updateProduct(id, productData) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden editar productos.', 'error');
        return;
    }

    try {
        const product = await apiRequest(`/products/${id}`, {
            method: 'PUT',
            body: JSON.stringify(productData)
        });
        showToast('Producto actualizado exitosamente', 'success');
        closeProductModal();
        loadProducts();
        return product;
    } catch (error) {
        showToast(`Error al actualizar producto: ${error.message}`, 'error');
        throw error;
    }
}

async function deleteProduct(id) {
    if (currentAuthUser?.role !== 'admin') {
        showToast('Acceso denegado. Solo administradores pueden eliminar productos.', 'error');
        return;
    }

    if (!confirm('¿Estás seguro de que quieres eliminar este producto?')) {
        return;
    }

    try {
        await apiRequest(`/products/${id}`, {
            method: 'DELETE'
        });
        showToast('Producto eliminado exitosamente', 'success');
        loadProducts();
    } catch (error) {
        showToast(`Error al eliminar producto: ${error.message}`, 'error');
    }
}

// Modal Management
function showUserForm(user = null) {
    currentUser = user;
    const modal = document.getElementById('user-modal');
    const title = document.getElementById('user-modal-title');
    const form = document.getElementById('user-form');
    
    title.textContent = user ? 'Editar Usuario' : 'Nuevo Usuario';
    
    if (user) {
        document.getElementById('user-id').value = user.id;
        document.getElementById('user-name').value = user.name;
        document.getElementById('user-email').value = user.email;
        document.getElementById('user-age').value = user.age;
    } else {
        form.reset();
        document.getElementById('user-id').value = '';
    }
    
    modal.style.display = 'block';
}

function closeUserModal() {
    const modal = document.getElementById('user-modal');
    modal.style.display = 'none';
    currentUser = null;
}

function showProductForm(product = null) {
    currentProduct = product;
    const modal = document.getElementById('product-modal');
    const title = document.getElementById('product-modal-title');
    const form = document.getElementById('product-form');
    
    title.textContent = product ? 'Editar Producto' : 'Nuevo Producto';
    
    if (product) {
        document.getElementById('product-id').value = product.id;
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-description').value = product.description;
        document.getElementById('product-category').value = product.category;
        document.getElementById('product-stock').value = product.stock;
    } else {
        form.reset();
        document.getElementById('product-id').value = '';
    }
    
    modal.style.display = 'block';
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    modal.style.display = 'none';
    currentProduct = null;
}

// Edit functions
async function editUser(id) {
    try {
        const user = await apiRequest(`/users/${id}`);
        showUserForm(user);
    } catch (error) {
        showToast(`Error al cargar usuario: ${error.message}`, 'error');
    }
}

async function editProduct(id) {
    try {
        const product = await apiRequest(`/products/${id}`);
        showProductForm(product);
    } catch (error) {
        showToast(`Error al cargar producto: ${error.message}`, 'error');
    }
}

// Form Listeners
function setupFormListeners() {
    // User form
    document.getElementById('user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const userData = {
            name: formData.get('name'),
            email: formData.get('email'),
            age: parseInt(formData.get('age'))
        };

        try {
            if (currentUser) {
                await updateUser(currentUser.id, userData);
            } else {
                await createUser(userData);
            }
        } catch (error) {
            // Error already handled in the functions
        }
    });

    // Product form
    document.getElementById('product-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(e.target);
        const productData = {
            name: formData.get('name'),
            price: parseFloat(formData.get('price')),
            description: formData.get('description'),
            category: formData.get('category'),
            stock: parseInt(formData.get('stock'))
        };

        try {
            if (currentProduct) {
                await updateProduct(currentProduct.id, productData);
            } else {
                await createProduct(productData);
            }
        } catch (error) {
            // Error already handled in the functions
        }
    });

    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        const userModal = document.getElementById('user-modal');
        const productModal = document.getElementById('product-modal');
        const loginModal = document.getElementById('login-modal');
        
        if (e.target === userModal) {
            closeUserModal();
        }
        if (e.target === productModal) {
            closeProductModal();
        }
        if (e.target === loginModal) {
            closeLoginModal();
        }
    });
}

// Global functions for onclick handlers
window.showUserForm = showUserForm;
window.closeUserModal = closeUserModal;
window.showProductForm = showProductForm;
window.closeProductModal = closeProductModal;
window.editUser = editUser;
window.editProduct = editProduct;
window.deleteUser = deleteUser;
window.deleteProduct = deleteProduct;
window.closeLoginModal = closeLoginModal;

// Authentication Functions
function initializeAuth() {
    const loginBtn = document.getElementById('login-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    loginBtn.addEventListener('click', showLoginModal);
    logoutBtn.addEventListener('click', logout);
}

function setupAuthListeners() {
    // Auth tabs
    const authTabs = document.querySelectorAll('.auth-tab');
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            switchAuthTab(tabName);
        });
    });

    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const loginData = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            await login(loginData);
        } catch (error) {
            // Error already handled in login function
        }
    });

    // Register form
    document.getElementById('register-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        
        if (formData.get('password') !== formData.get('confirmPassword')) {
            showToast('Las contraseñas no coinciden', 'error');
            return;
        }

        const registerData = {
            email: formData.get('email'),
            password: formData.get('password'),
            userId: formData.get('userId')
        };

        try {
            await register(registerData);
        } catch (error) {
            // Error already handled in register function
        }
    });
}

function switchAuthTab(tabName) {
    const authTabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const modalTitle = document.getElementById('login-modal-title');

    authTabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabName) {
            tab.classList.add('active');
        }
    });

    if (tabName === 'login') {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        modalTitle.textContent = 'Iniciar Sesión';
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        modalTitle.textContent = 'Registrarse';
    }
}

function showLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.style.display = 'block';
    switchAuthTab('login');
}

function closeLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.style.display = 'none';
    document.getElementById('login-form').reset();
    document.getElementById('register-form').reset();
}

async function login(loginData) {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(loginData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error en el login');
        }

        const data = await response.json();
        authToken = data.token;
        currentAuthUser = data.user;
        
        localStorage.setItem('authToken', authToken);
        localStorage.setItem('currentUser', JSON.stringify(currentAuthUser));
        
        showToast('Sesión iniciada exitosamente', 'success');
        closeLoginModal();
        showLogoutButton();
        
        // Update UI based on role
        updateUIForRole(currentAuthUser.role);
        
        // Load data after successful login based on role
        if (currentAuthUser.role === 'admin') {
            switchTab('users');
        } else {
            switchTab('products-cards');
        }
        
    } catch (error) {
        showToast(`Error al iniciar sesión: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

async function register(registerData) {
    try {
        showLoading();
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(registerData)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Error en el registro');
        }

        const data = await response.json();
        showToast('Usuario registrado exitosamente. Ahora puedes iniciar sesión.', 'success');
        switchAuthTab('login');
        document.getElementById('register-form').reset();
        
    } catch (error) {
        showToast(`Error al registrarse: ${error.message}`, 'error');
    } finally {
        hideLoading();
    }
}

async function verifyToken() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            currentAuthUser = data.user;
            showLogoutButton();
            
            // Update UI based on role
            updateUIForRole(currentAuthUser.role);
            
            // Load data based on role
            if (currentAuthUser.role === 'admin') {
                switchTab('users');
            } else {
                switchTab('products-cards');
            }
        } else {
            logout();
        }
    } catch (error) {
        console.error('Error verifying token:', error);
        logout();
    }
}

function logout() {
    authToken = null;
    currentAuthUser = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    
    showToast('Sesión cerrada exitosamente', 'info');
    showLoginButton();
    
    // Hide user info and navigation
    document.getElementById('user-info').classList.add('hidden');
    document.getElementById('admin-nav').classList.add('hidden');
    document.getElementById('user-nav').classList.add('hidden');
    
    // Clear data
    document.getElementById('users-tbody').innerHTML = '';
    document.getElementById('products-tbody').innerHTML = '';
    document.getElementById('products-cards-grid').innerHTML = '';
    
    // Hide all content sections
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
}

function showLoginButton() {
    document.getElementById('login-btn').classList.remove('hidden');
    document.getElementById('logout-btn').classList.add('hidden');
}

function showLogoutButton() {
    document.getElementById('login-btn').classList.add('hidden');
    document.getElementById('logout-btn').classList.remove('hidden');
} 