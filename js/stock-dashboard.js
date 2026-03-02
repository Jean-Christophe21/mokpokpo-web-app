/* ============================================
   MOKPOKPO - STOCK DASHBOARD LOGIC
   Modern, Optimized, Clean Architecture
   ============================================ */

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// ===== STATE MANAGEMENT =====
const StockDashboard = {
  state: {
    products: [],
    harvests: [],
    movements: [],
    currentFilter: 'all',
    isLoading: false
  },
  
  /**
   * Initialize the dashboard
   */
  async init() {
    console.log('?? Stock Dashboard Initializing...');
    
    // Check authentication
    if (!this.checkAuth()) {
      return;
    }
    
    // Setup UI
    this.setupUI();
    
    // Load initial data
    await this.loadAllData();
    
    // Setup auto-refresh (every 30 seconds)
    setInterval(() => this.refreshCurrentSection(), 30000);
    
    console.log('? Stock Dashboard Ready');
  },
  
  /**
   * Check user authentication and role
   * @returns {boolean} Is authenticated
   */
  checkAuth() {
    const token = getToken();
    const user = getCurrentUser();
    
    if (!token || !user) {
      showToast('Session expirée. Reconnexion nécessaire.', 'error');
      setTimeout(() => window.location.href = 'stock-login.html', 1500);
      return false;
    }
    
    if (user.role !== 'GEST_STOCK') {
      showToast('Accès réservé aux gestionnaires de stock.', 'error');
      setTimeout(() => window.location.href = 'index.html', 1500);
      return false;
    }
    
    // Update user info in UI
    setElement('userName', user.prenom || 'Gestionnaire');
    setElement('userNameNav', user.prenom || 'Gestionnaire');
    
    return true;
  },
  
  /**
   * Setup UI event listeners
   */
  setupUI() {
    // Navigation
    const navItems = document.querySelectorAll('[data-section]');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchSection(item.dataset.section);
      });
    });
    
    // Filters
    const filterChips = document.querySelectorAll('.filter-chip');
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.state.currentFilter = chip.dataset.filter;
        this.applyFilter();
      });
    });
    
    // Harvest Form
    const harvestForm = document.getElementById('harvestForm');
    if (harvestForm) {
      harvestForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.submitHarvest();
      });
    }
    
    // Set default date to today
    const harvestDate = document.getElementById('harvestDate');
    if (harvestDate) {
      harvestDate.valueAsDate = new Date();
    }
    
    // Mobile menu toggle
    const menuToggle = document.getElementById('menuToggle');
    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('mobile-open');
      });
    }
  },
  
  /**
   * Switch between sections
   * @param {string} sectionName - Section to show
   */
  switchSection(sectionName) {
    // Update navigation
    document.querySelectorAll('[data-section]').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`)?.classList.add('active');
    
    // Show section
    document.querySelectorAll('.dashboard-section').forEach(section => {
      section.classList.add('d-none');
    });
    document.getElementById(`${sectionName}-section`)?.classList.remove('d-none');
    
    // Load section data
    this.loadSectionData(sectionName);
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  
  /**
   * Load all initial data
   */
  async loadAllData() {
    await Promise.all([
      this.loadProducts(),
      this.loadRecentActivity(),
      this.loadHarvestOptions()
    ]);
    
    this.updateStats();
  },
  
  /**
   * Load section-specific data
   * @param {string} section - Section name
   */
  async loadSectionData(section) {
    switch (section) {
      case 'overview':
        await this.loadRecentActivity();
        break;
      case 'stocks':
        await this.loadProducts();
        this.renderProducts();
        break;
      case 'harvests':
        await this.loadHarvests();
        break;
      case 'movements':
        await this.loadMovements();
        break;
      case 'alerts':
        await this.loadAlerts();
        break;
    }
  },
  
  /**
   * Refresh current section
   */
  async refreshCurrentSection() {
    const activeSection = document.querySelector('[data-section].active');
    if (activeSection) {
      await this.loadSectionData(activeSection.dataset.section);
    }
  },
  
  // ===== API CALLS =====
  
  /**
   * Load all products from API
   */
  async loadProducts() {
    const token = getToken();
    if (!token) return;
    
    try {
      const response = await fetch(`${API_URL}/produits`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      this.state.products = await response.json();
      console.log('? Products loaded:', this.state.products.length);
      
    } catch (error) {
      console.error('? Error loading products:', error);
      showToast('Erreur lors du chargement des produits', 'error');
    }
  },
  
  /**
   * Load recent activity (last 10 movements)
   */
  async loadRecentActivity() {
    const token = getToken();
    if (!token) return;
    
    try {
      const response = await fetch(`${API_URL}/historiques?limit=10`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      const data = await response.json();
      this.renderRecentActivity(data);
      
    } catch (error) {
      console.error('? Error loading activity:', error);
      this.renderRecentActivity([]);
    }
  },
  
  /**
   * Load harvest options for dropdown
   */
  async loadHarvestOptions() {
    await this.loadProducts();
    
    const select = document.getElementById('harvestProduct');
    if (!select) return;
    
    select.innerHTML = '<option value="">Sélectionner un produit...</option>';
    
    this.state.products.forEach(product => {
      const option = document.createElement('option');
      option.value = product.id;
      option.textContent = product.nom;
      select.appendChild(option);
    });
  },
  
  /**
   * Load harvests history
   */
  async loadHarvests() {
    const token = getToken();
    if (!token) return;
    
    try {
      // Get all ENTREE type movements
      const response = await fetch(`${API_URL}/historiques?type_mouvement=ENTREE&limit=20`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      this.state.harvests = await response.json();
      this.renderHarvests();
      
    } catch (error) {
      console.error('? Error loading harvests:', error);
      this.renderHarvests([]);
    }
  },
  
  /**
   * Load movements history
   */
  async loadMovements() {
    const token = getToken();
    if (!token) return;
    
    try {
      const response = await fetch(`${API_URL}/historiques?limit=50`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      this.state.movements = await response.json();
      this.renderMovements();
      
    } catch (error) {
      console.error('? Error loading movements:', error);
      this.renderMovements([]);
    }
  },
  
  /**
   * Load alerts (low stock products)
   */
  async loadAlerts() {
    await this.loadProducts();
    
    // Filter products with stock < 10
    const alerts = this.state.products.filter(p => p.quantite_en_stock < 10);
    
    this.renderAlerts(alerts);
  },
  
  // ===== RENDERING =====
  
  /**
   * Update statistics cards
   */
  updateStats() {
    const products = this.state.products;
    
    // Total products
    setElement('totalProducts', products.length);
    
    // Low stock count
    const lowStock = products.filter(p => p.quantite_en_stock < 10).length;
    setElement('lowStockAlert', lowStock);
    
    // Update alerts badge
    const alertsBadge = document.getElementById('alertsBadge');
    if (alertsBadge) {
      if (lowStock > 0) {
        alertsBadge.textContent = lowStock;
        alertsBadge.style.display = 'flex';
      } else {
        alertsBadge.style.display = 'none';
      }
    }
    
    // Total value
    const totalValue = products.reduce((sum, p) => {
      return sum + (p.quantite_en_stock * (p.prix_unitaire || 0));
    }, 0);
    setElement('totalValue', formatCurrency(totalValue));
    
    // Trends (mocked for now - would need historical data)
    setElement('productsTrend', '0%');
    setElement('valueTrend', '0%');
  },
  
  /**
   * Render products table
   */
  renderProducts() {
    const tbody = document.getElementById('productsList');
    if (!tbody) return;
    
    let products = this.state.products;
    
    // Apply filter
    if (this.state.currentFilter === 'lowstock') {
      products = products.filter(p => p.quantite_en_stock > 0 && p.quantite_en_stock < 10);
    } else if (this.state.currentFilter === 'outofstock') {
      products = products.filter(p => p.quantite_en_stock === 0);
    } else if (this.state.currentFilter === 'instock') {
      products = products.filter(p => p.quantite_en_stock >= 10);
    }
    
    // Update count
    setElement('productsCount', products.length);
    
    // Render table
    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="empty-state">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
              <h3>Aucun produit</h3>
              <p>Aucun produit trouvé avec ce filtre.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    tbody.innerHTML = products.map(product => {
      const stock = product.quantite_en_stock || 0;
      const price = product.prix_unitaire || 0;
      const value = stock * price;
      
      let statusBadge, statusClass;
      if (stock === 0) {
        statusBadge = 'Rupture';
        statusClass = 'badge-danger';
      } else if (stock < 10) {
        statusBadge = 'Stock bas';
        statusClass = 'badge-warning';
      } else {
        statusBadge = 'En stock';
        statusClass = 'badge-success';
      }
      
      return `
        <tr>
          <td>
            <div style="font-weight: 600;">${product.nom}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${product.type || 'Non catégorisé'}</div>
          </td>
          <td style="font-weight: 600;">${stock.toFixed(2)} kg</td>
          <td>${formatCurrency(price)}</td>
          <td style="font-weight: 600;">${formatCurrency(value)}</td>
          <td><span class="badge ${statusClass}">${statusBadge}</span></td>
        </tr>
      `;
    }).join('');
  },
  
  /**
   * Render recent activity
   * @param {Array} activities - Activity data
   */
  renderRecentActivity(activities) {
    const tbody = document.getElementById('activityList');
    if (!tbody) return;
    
    if (!activities || activities.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="empty-state">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              </svg>
              <h3>Aucune activité</h3>
              <p>Aucune activité récente.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    tbody.innerHTML = activities.map(activity => {
      const typeClass = activity.type_mouvement === 'ENTREE' ? 'badge-success' : 'badge-info';
      const typeLabel = activity.type_mouvement === 'ENTREE' ? 'Entrée' : 'Sortie';
      
      return `
        <tr>
          <td>${formatDate(activity.date_mouvement || activity.created_at)}</td>
          <td><span class="badge ${typeClass}">${typeLabel}</span></td>
          <td style="font-weight: 600;">${activity.produit_nom || 'Produit #' + activity.produit_id}</td>
          <td style="font-weight: 600;">${activity.quantite_modifiee} kg</td>
          <td style="color: var(--text-muted);">${activity.utilisateur_nom || 'Système'}</td>
        </tr>
      `;
    }).join('');
  },
  
  /**
   * Render harvests timeline
   */
  renderHarvests() {
    const container = document.getElementById('harvestsList');
    if (!container) return;
    
    const harvests = this.state.harvests;
    
    if (harvests.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10 Z"/>
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
          </svg>
          <h3>Aucune récolte</h3>
          <p>Enregistrez votre première récolte.</p>
        </div>
      `;
      return;
    }
    
    container.innerHTML = harvests.map(harvest => `
      <div class="timeline-item">
        <div class="timeline-marker"></div>
        <div class="timeline-content">
          <div class="timeline-date">${getRelativeTime(harvest.date_mouvement || harvest.created_at)}</div>
          <div class="timeline-title">${harvest.produit_nom || 'Produit #' + harvest.produit_id}</div>
          <div class="timeline-meta">
            <strong>+${harvest.quantite_modifiee} kg</strong> • 
            ${harvest.utilisateur_nom || 'Utilisateur inconnu'}
          </div>
        </div>
      </div>
    `).join('');
    
    // Update badge
    const harvestsBadge = document.getElementById('harvestsBadge');
    if (harvestsBadge && harvests.length > 0) {
      harvestsBadge.textContent = harvests.length;
      harvestsBadge.style.display = 'flex';
    }
  },
  
  /**
   * Render movements table
   */
  renderMovements() {
    const tbody = document.getElementById('movementsList');
    if (!tbody) return;
    
    let movements = this.state.movements;
    
    // Apply filter
    if (this.state.currentFilter === 'entree') {
      movements = movements.filter(m => m.type_mouvement === 'ENTREE');
    } else if (this.state.currentFilter === 'sortie') {
      movements = movements.filter(m => m.type_mouvement === 'SORTIE');
    }
    
    if (movements.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
              </svg>
              <h3>Aucun mouvement</h3>
              <p>Aucun mouvement enregistré.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    tbody.innerHTML = movements.map(movement => {
      const typeClass = movement.type_mouvement === 'ENTREE' ? 'badge-success' : 'badge-info';
      const typeLabel = movement.type_mouvement === 'ENTREE' ? 'Entrée' : 'Sortie';
      
      return `
        <tr>
          <td>${formatDateTime(movement.date_mouvement || movement.created_at)}</td>
          <td><span class="badge ${typeClass}">${typeLabel}</span></td>
          <td style="font-weight: 600;">${movement.produit_nom || 'Produit #' + movement.produit_id}</td>
          <td style="font-weight: 600;">${movement.quantite_modifiee} kg</td>
          <td>${movement.quantite_apres_mouvement || '-'} kg</td>
          <td style="color: var(--text-muted);">${movement.utilisateur_nom || 'Système'}</td>
        </tr>
      `;
    }).join('');
  },
  
  /**
   * Render alerts table
   * @param {Array} alerts - Alert products
   */
  renderAlerts(alerts) {
    const tbody = document.getElementById('alertsList');
    if (!tbody) return;
    
    // Sort by urgency
    alerts.sort((a, b) => a.quantite_en_stock - b.quantite_en_stock);
    
    // Update count
    setElement('alertsCount', alerts.length);
    
    if (alerts.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <h3>Aucune alerte</h3>
              <p>Tous les stocks sont au niveau optimal ! ??</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }
    
    tbody.innerHTML = alerts.map(product => {
      const stock = product.quantite_en_stock || 0;
      const threshold = 10; // Seuil minimum
      const missing = threshold - stock;
      
      let priority, priorityClass;
      if (stock === 0) {
        priority = 'Critique';
        priorityClass = 'badge-danger';
      } else if (stock < 5) {
        priority = 'Élevée';
        priorityClass = 'badge-warning';
      } else {
        priority = 'Moyenne';
        priorityClass = 'badge-info';
      }
      
      return `
        <tr>
          <td>
            <div style="font-weight: 600;">${product.nom}</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">${product.type || 'Non catégorisé'}</div>
          </td>
          <td style="font-weight: 600; color: ${stock === 0 ? 'var(--danger)' : 'var(--text-primary)'};">${stock.toFixed(2)} kg</td>
          <td>${threshold} kg</td>
          <td style="font-weight: 600; color: var(--danger);">${missing.toFixed(2)} kg</td>
          <td><span class="badge ${priorityClass}">${priority}</span></td>
          <td>
            <button class="btn btn-primary btn-sm" onclick="StockDashboard.quickHarvest(${product.id}, '${product.nom}')">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Approvisionner
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },
  
  /**
   * Apply current filter to table
   */
  applyFilter() {
    const activeSection = document.querySelector('[data-section].active');
    if (!activeSection) return;
    
    const section = activeSection.dataset.section;
    
    if (section === 'stocks') {
      this.renderProducts();
    } else if (section === 'movements') {
      this.renderMovements();
    }
  },
  
  // ===== ACTIONS =====
  
  /**
   * Submit new harvest
   */
  async submitHarvest() {
    const token = getToken();
    if (!token) return;
    
    // Get form values
    const productId = document.getElementById('harvestProduct').value;
    const quantity = parseFloat(document.getElementById('harvestQuantity').value);
    const date = document.getElementById('harvestDate').value;
    const comment = document.getElementById('harvestComment').value;
    
    // Validate
    if (!productId || !quantity || quantity <= 0) {
      showToast('Veuillez remplir tous les champs obligatoires', 'warning');
      return;
    }
    
    try {
      // Create harvest (ENTREE movement)
      const response = await fetch(`${API_URL}/historiques`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          produit_id: parseInt(productId),
          type_mouvement: 'ENTREE',
          quantite_modifiee: quantity,
          date_mouvement: date,
          commentaire: comment || null
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Erreur lors de l\'enregistrement');
      }
      
      showToast('? Récolte enregistrée avec succès !', 'success');
      
      // Reset form
      document.getElementById('harvestForm').reset();
      document.getElementById('harvestDate').valueAsDate = new Date();
      
      // Reload data
      await this.loadAllData();
      await this.loadHarvests();
      
    } catch (error) {
      console.error('? Error submitting harvest:', error);
      showToast(error.message || 'Erreur lors de l\'enregistrement', 'error');
    }
  },
  
  /**
   * Quick harvest from alerts
   * @param {number} productId - Product ID
   * @param {string} productName - Product name
   */
  quickHarvest(productId, productName) {
    // Switch to harvests section
    this.switchSection('harvests');
    
    // Pre-fill form
    setTimeout(() => {
      document.getElementById('harvestProduct').value = productId;
      document.getElementById('harvestQuantity').focus();
      showToast(`Prêt à enregistrer une récolte pour ${productName}`, 'info');
    }, 300);
  },
  
  /**
   * Refresh stocks data
   */
  async refreshStocks() {
    showToast('Actualisation en cours...', 'info', 1000);
    await this.loadProducts();
    this.renderProducts();
    this.updateStats();
    showToast('? Données actualisées', 'success');
  },
  
  /**
   * Refresh alerts data
   */
  async refreshAlerts() {
    showToast('Actualisation en cours...', 'info', 1000);
    await this.loadAlerts();
    showToast('? Alertes actualisées', 'success');
  }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  StockDashboard.init();
});

// ===== EXPORT FOR TESTING =====
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { StockDashboard };
}
