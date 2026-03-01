// Admin Dashboard Logic - Optimized

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// Section loader map
const ADMIN_SECTION_LOADERS = {
    'users': loadUsers,
    'products': loadProducts,
    'stocks': loadStocks,
    'orders': loadOrders,
    'alerts': loadAlerts,
    'predictions': loadPredictions
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = getCurrentUser();
    const token = getToken();
    
    if (!token || currentUser?.role !== 'ADMIN') {
        window.location.href = 'admin-login.html';
        return;
    }
    
    // Initialize dashboard
    setupNavigation();
    updateUserDisplay();
    loadDashboardStats();
    loadRecentActivity();
});

// Setup navigation with event delegation
function setupNavigation() {
    const navLinks = document.querySelectorAll('[data-section]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            
            // Update active states
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show section
            showSection(section);
        });
    });
}

// Show section and load data
function showSection(sectionName) {
    const sections = document.querySelectorAll('.dashboard-section');
    sections.forEach(section => section.classList.add('d-none'));
    
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.remove('d-none');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Load section data
        if (ADMIN_SECTION_LOADERS[sectionName]) {
            ADMIN_SECTION_LOADERS[sectionName]();
        }
    }
}

// Update user display
function updateUserDisplay() {
    const currentUser = getCurrentUser();
    const displayName = currentUser?.prenom || currentUser?.email?.split('@')[0] || 'Admin';
    
    const displayElement = document.getElementById('userNameDisplay');
    if (displayElement) {
        displayElement.textContent = displayName;
    }
}

// Load dashboard stats
async function loadDashboardStats() {
    const token = getToken();
    if (!token) return;

    try {
        const [users, products, orders, ventes] = await Promise.all([
            fetchData('/utilisateurs/'),
            fetchData('/produits/'),
            fetchData('/commandes/'),
            fetchData('/ventes/')
        ]);
        
        updateAdminStats(users, products, orders, ventes);
    } catch (error) {
        console.error('Error loading dashboard stats');
    }
}

// Fetch API data with error handling
async function fetchData(endpoint) {
    const token = getToken();
    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.ok ? response.json() : [];
    } catch (error) {
        return [];
    }
}

// Update admin statistics
function updateAdminStats(users = [], products = [], orders = [], ventes = []) {
    const stats = {
        'totalUsers': users.length || 0,
        'totalProducts': products.length || 0,
        'totalOrders': orders.length || 0,
        'totalSales': ventes.length || 0,
        'activeUsers': (users || []).filter(u => u.actif).length || 0
    };
    
    Object.entries(stats).forEach(([id, value]) => {
        setElementText(id, value);
    });
}

// Load recent activity
function loadRecentActivity() {
    console.log('Loading recent activity...');
}

// Placeholder section loaders
function loadUsers() {
    console.log('Loading users...');
}

function loadProducts() {
    console.log('Loading products...');
}

function loadStocks() {
    console.log('Loading stocks...');
}

function loadOrders() {
    console.log('Loading orders...');
}

function loadAlerts() {
    console.log('Loading alerts...');
}

function loadPredictions() {
    console.log('Loading predictions...');
}

// Helper functions
function setElementText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

// Logout
function logout() {
    clearAuthData();
    window.location.href = 'admin-login.html';
}
