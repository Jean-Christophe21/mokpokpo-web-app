// Commercial Dashboard Logic - Optimized

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// Section loader map
const SECTION_LOADERS = {
    'products': loadProducts,
    'orders': loadOrders,
    'reservations': loadReservations,
    'sales': initSalesDateFilters,
    'predictions': loadSalesPredictions
};

document.addEventListener('DOMContentLoaded', () => {
    const token = getToken();
    const currentUser = getCurrentUser();
    
    if (!token || currentUser?.role !== 'GEST_COMMERCIAL') {
        alert('Accès réservé aux gestionnaires commerciaux.');
        window.location.href = 'commercial-login.html';
        return;
    }

    // Initialize dashboard
    loadUserInfo();
    initSectionNavigation();
    loadDashboardStats();
    loadRecentActivity();
    
    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadDashboardStats();
        loadRecentActivity();
    }, 30000);
});

// Section Navigation
function initSectionNavigation() {
    const navLinks = document.querySelectorAll('[data-section]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const sectionId = link.getAttribute('data-section');
            
            // Update active states
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Hide all sections
            document.querySelectorAll('.dashboard-section').forEach(section => {
                section.classList.add('d-none');
            });
            
            // Show selected section
            const sectionElement = document.getElementById(`${sectionId}-section`);
            if (sectionElement) {
                sectionElement.classList.remove('d-none');
                window.scrollTo({ top: 0, behavior: 'smooth' });
                
                // Load section data
                if (SECTION_LOADERS[sectionId]) {
                    SECTION_LOADERS[sectionId]();
                }
            }
        });
    });
}

// Load User Info
function loadUserInfo() {
    const currentUser = getCurrentUser();
    const userNameDisplay = document.getElementById('userNameDisplay');
    
    if (userNameDisplay && currentUser?.prenom) {
        userNameDisplay.textContent = currentUser.prenom;
    }
}

// Load Dashboard Stats
async function loadDashboardStats() {
    const token = getToken();
    if (!token) return;

    try {
        const [products, orders, reservations] = await Promise.all([
            fetchData('/produits/'),
            fetchData('/commandes/'),
            fetchData('/reservations/')
        ]);
        
        updateCommercialStats(products, orders, reservations);
    } catch (error) {
        console.error('Error loading stats');
    }
}

// Fetch data from API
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

// Update commercial stats
function updateCommercialStats(products = [], orders = [], reservations = []) {
    const pendingOrders = orders.filter(o => o.statut === 'EN_ATTENTE');
    const pendingReservations = reservations.filter(r => r.statut === 'EN_ATTENTE');
    const monthlySales = orders.filter(o => isCurrentMonth(o.date));
    
    setElementText('totalProducts', products.length || 0);
    setElementText('totalOrders', pendingOrders.length || 0);
    setElementText('pendingOrdersBadge', pendingOrders.length || 0);
    setElementText('totalReservations', pendingReservations.length || 0);
    setElementText('pendingReservationsBadge', pendingReservations.length || 0);
    setElementText('monthlySales', monthlySales.length || 0);
    
    // Add pulse animation if there are pending items
    const badges = {
        'pendingOrdersBadge': pendingOrders.length > 0,
        'pendingReservationsBadge': pendingReservations.length > 0
    };
    
    Object.entries(badges).forEach(([id, shouldAdd]) => {
        const element = document.getElementById(id);
        if (element) {
            if (shouldAdd) element.classList.add('badge-pulse');
            else element.classList.remove('badge-pulse');
        }
    });
}

// Load recent activity
function loadRecentActivity() {
    // Placeholder for recent activity loading
    console.log('Loading recent activity...');
}

// Placeholder section loaders
function loadProducts() {
    console.log('Loading products...');
}

function loadOrders() {
    console.log('Loading orders...');
}

function loadReservations() {
    console.log('Loading reservations...');
}

function initSalesDateFilters() {
    const today = new Date().toISOString().split('T')[0];
    const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    
    if (startDate) startDate.value = firstDay;
    if (endDate) endDate.value = today;
}

function loadSalesPredictions() {
    console.log('Loading sales predictions...');
}

// Helper functions
function setElementText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function isCurrentMonth(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    window.location.href = 'commercial-login.html';
}
