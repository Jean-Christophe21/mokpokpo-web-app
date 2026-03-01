// Stock Dashboard Logic - Optimized

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// Section loader map
const SECTION_LOADERS = {
    'stocks': loadStocks,
    'movements': loadMovements,
    'alerts': loadAlerts,
    'predictions': loadHistoricalData
};

document.addEventListener('DOMContentLoaded', () => {
    const token = getToken();
    const currentUser = getCurrentUser();
    
    if (!token || currentUser?.role !== 'GEST_STOCK') {
        alert('Accès réservé aux gestionnaires de stock.');
        window.location.href = 'stock-login.html';
        return;
    }

    // Initialize dashboard
    loadUserInfo();
    initSectionNavigation();
    loadDashboardStats();
    loadProductsForHarvest();
    initHarvestForm();
    
    // Auto-refresh stats every 30 seconds
    setInterval(() => {
        loadDashboardStats();
        const activeSection = document.querySelector('[data-section].active');
        if (activeSection && SECTION_LOADERS[activeSection.getAttribute('data-section')]) {
            SECTION_LOADERS[activeSection.getAttribute('data-section')]();
        }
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
        // Update basic stats from API
        const response = await fetch(`${API_URL}/produits`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
            const products = await response.json();
            updateStockStats(products);
        }
    } catch (error) {
        console.error('Error loading stats');
    }
}

// Update stock statistics
function updateStockStats(products) {
    const totalProducts = products.length || 0;
    const lowStockCount = (products || []).filter(p => p.quantite_stock < 10).length;
    const totalValue = (products || []).reduce((sum, p) => sum + (p.prix_unitaire * (p.quantite_stock || 0)), 0);
    
    setElementText('totalProducts', totalProducts);
    setElementText('lowStockAlert', lowStockCount);
    setElementText('totalValue', totalValue.toLocaleString());
}

// Load products for harvest form
function loadProductsForHarvest() {
    const selectElement = document.getElementById('harvestProduct');
    if (!selectElement) return;
    
    // This would typically fetch from API
    selectElement.innerHTML = '<option>Sélectionner un produit...</option>';
}

// Initialize harvest form
function initHarvestForm() {
    const form = document.getElementById('harvestForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const productId = document.getElementById('harvestProduct')?.value;
        const quantity = parseInt(document.getElementById('harvestQuantity')?.value) || 0;
        const harvestDate = document.getElementById('harvestDate')?.value;
        
        if (productId && quantity > 0 && harvestDate) {
            recordHarvest(productId, quantity, harvestDate);
        }
    });
}

// Record harvest
function recordHarvest(productId, quantity, harvestDate) {
    const harvests = JSON.parse(localStorage.getItem('harvests') || '[]');
    harvests.push({
        id: Date.now(),
        productId,
        quantity,
        harvestDate,
        recordedDate: new Date().toISOString()
    });
    localStorage.setItem('harvests', JSON.stringify(harvests));
    
    // Reset form and show success
    document.getElementById('harvestForm')?.reset();
    showNotification('Récolte enregistrée', 'success');
    loadMovements();
}

// Placeholder functions for section loaders
function loadStocks() {
    console.log('Loading stocks...');
    // Implementation would go here
}

function loadMovements() {
    console.log('Loading movements...');
    // Implementation would go here
}

function loadAlerts() {
    console.log('Loading alerts...');
    // Implementation would go here
}

function loadHistoricalData() {
    console.log('Loading historical data...');
    // Implementation would go here
}

// Helper function for notifications
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} position-fixed top-0 start-50 translate-middle-x mt-3 shadow-lg`;
    notification.style.zIndex = '9999';
    notification.innerHTML = `<strong>${type === 'success' ? '?' : '?'}</strong> ${message}`;
    notification.style.padding = '12px 24px';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.3s';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Helper function
function setElementText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}
