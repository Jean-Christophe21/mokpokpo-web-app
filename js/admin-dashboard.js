/* ============================================
   MOKPOKPO - ADMIN DASHBOARD LOGIC
   Modern, Complete, Master Control
   ============================================ */

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// ===== STATE MANAGEMENT =====
const AdminDashboard = {
  state: {
    users: [],
    products: [],
    orders: [],
    stocks: [],
    currentUserFilter: 'all-users',
    currentStockFilter: 'all-stocks',
    isLoading: false
  },
  
  /**
   * Initialize the dashboard
   */
  async init() {
    console.log('?? Admin Dashboard Initializing...');
    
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
    
    console.log('? Admin Dashboard Ready');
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
      setTimeout(() => window.location.href = 'admin-login.html', 1500);
      return false;
    }
    
    if (user.role !== 'ADMIN') {
      showToast('Accès réservé aux administrateurs.', 'error');
      setTimeout(() => window.location.href = 'index.html', 1500);
      return false;
    }
    
    // Update user info in UI
    setElement('userName', user.prenom || 'Admin');
    setElement('userNameNav', user.prenom || 'Admin');
    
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
    
    // User Filters
    const userFilters = document.querySelectorAll('.filter-chip[data-filter*="users"], .filter-chip[data-filter^="CLIENT"], .filter-chip[data-filter^="GEST"], .filter-chip[data-filter="ADMIN"]');
    userFilters.forEach(chip => {
      chip.addEventListener('click', () => {
        userFilters.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.state.currentUserFilter = chip.dataset.filter;
        this.applyUserFilter();
      });
    });
    
    // Stock Filters
    const stockFilters = document.querySelectorAll('.filter-chip[data-filter*="stock"]');
    stockFilters.forEach(chip => {
      chip.addEventListener('click', () => {
        stockFilters.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.state.currentStockFilter = chip.dataset.filter;
        this.applyStockFilter();
      });
    });
  },
  
  /**
   * Switch between sections with modern animations
   * @param {string} sectionName - Section to show
   */
  switchSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
      section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
      targetSection.classList.add('active');
    }
    
    // Update navigation active state
    document.querySelectorAll('[data-section]').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.section === sectionName) {
        item.classList.add('active');
      }
    });
    
    // Update page title
    const titles = {
      overview: 'Tableau de Bord',
      users: 'Gestion des Utilisateurs',
      products: 'Catalogue Produits',
      stocks: 'Gestion des Stocks',
      orders: 'Gestion des Commandes',
      analytics: 'Analytics',
      reports: 'Rapports',
      settings: 'Paramètres'
    };
    
    const badges = {
      overview: 'Vue d\'ensemble',
      users: 'Utilisateurs',
      products: 'Produits',
      stocks: 'Stocks',
      orders: 'Commandes',
      analytics: 'Analytics',
      reports: 'Rapports',
      settings: 'Système'
    };
    
    setElement('pageTitle', titles[sectionName] || 'Tableau de Bord');
    setElement('sectionBadge', badges[sectionName] || 'Vue d\'ensemble');
    
    // Load section data if needed
    this.loadSectionData(sectionName);
  },
  
  /**
   * Load data for specific section
   * @param {string} section - Section name
   */
  async loadSectionData(section) {
    switch(section) {
      case 'overview':
        await this.loadOverview();
        break;
      case 'users':
        await this.loadUsers();
        break;
      case 'products':
        await this.loadProducts();
        break;
      case 'stocks':
        await this.loadStocks();
        break;
      case 'orders':
        await this.loadOrders();
        break;
      case 'reports':
        this.loadReports();
        break;
    }
  },
  
  /**
   * Load all initial data
   */
  async loadAllData() {
    showLoading('overview-section');
    
    try {
      const [users, products, orders] = await Promise.all([
        this.fetchAPI('/utilisateurs/'),
        this.fetchAPI('/produits/'),
        this.fetchAPI('/commandes/')
      ]);
      
      this.state.users = users || [];
      this.state.products = products || [];
      this.state.orders = orders || [];
      
      this.updateStats();
      this.renderRecentActivity();
      
    } catch (error) {
      console.error('Error loading data:', error);
      showToast('Erreur lors du chargement des données', 'error');
    } finally {
      hideLoading('overview-section');
    }
  },
  
  /**
   * Load overview section
   */
  async loadOverview() {
    await this.loadAllData();
  },
  
  /**
   * Update statistics cards
   */
  updateStats() {
    const { users, products, orders } = this.state;
    
    // Total users
    setElement('totalUsers', users.length);
    
    // Total products
    setElement('totalProducts', products.length);
    
    // Total orders
    setElement('totalOrders', orders.length);
    
    // Calculate total revenue
    const totalRevenue = orders
      .filter(o => o.statut !== 'ANNULEE')
      .reduce((sum, o) => sum + (parseFloat(o.montant_total) || 0), 0);
    
    setElement('totalRevenue', formatCurrency(totalRevenue));
    
    // Stock badge (low stock items)
    const lowStockItems = products.filter(p => p.quantite_stock < 10).length;
    const stocksBadge = document.getElementById('stocksBadge');
    if (stocksBadge) {
      if (lowStockItems > 0) {
        stocksBadge.textContent = lowStockItems;
        stocksBadge.style.display = 'inline-flex';
      } else {
        stocksBadge.style.display = 'none';
      }
    }
  },
  
  /**
   * Render recent activity
   */
  renderRecentActivity() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    const { orders, users } = this.state;
    
    // Create activity from orders and new users
    const activities = [
      ...orders.slice(0, 5).map(o => ({
        date: o.date_commande,
        action: 'Commande',
        user: o.client?.prenom || 'Client',
        details: `Commande #${o.id} - ${formatCurrency(o.montant_total)}`,
        status: o.statut
      })),
      ...users.slice(0, 3).map(u => ({
        date: u.date_inscription,
        action: 'Inscription',
        user: u.prenom || 'Utilisateur',
        details: `Nouveau ${u.role}`,
        status: 'EN_COURS'
      }))
    ];
    
    // Sort by date (most recent first)
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (activities.length === 0) {
      activityList.innerHTML = `
        <tr>
          <td colspan="5" class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <p>Aucune activité récente</p>
          </td>
        </tr>
      `;
      return;
    }
    
    activityList.innerHTML = activities.slice(0, 10).map(activity => `
      <tr>
        <td>${formatDate(activity.date)}</td>
        <td>
          <span class="badge ${activity.action === 'Commande' ? 'badge-info' : 'badge-success'}">
            ${activity.action}
          </span>
        </td>
        <td>${escapeHtml(activity.user)}</td>
        <td>${escapeHtml(activity.details)}</td>
        <td>${this.getStatusBadge(activity.status)}</td>
      </tr>
    `).join('');
  },
  
  /**
   * Load users section
   */
  async loadUsers() {
    const usersList = document.getElementById('usersList');
    if (!usersList) return;
    
    showLoading('users-section');
    
    try {
      const users = await this.fetchAPI('/utilisateurs/');
      this.state.users = users || [];
      
      // Update filter counts
      this.updateUserFilterCounts();
      
      // Render users
      this.renderUsers();
      
    } catch (error) {
      console.error('Error loading users:', error);
      showToast('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      hideLoading('users-section');
    }
  },
  
  /**
   * Update user filter counts
   */
  updateUserFilterCounts() {
    const { users } = this.state;
    
    setElement('allUsersCount', users.length);
    setElement('clientsCount', users.filter(u => u.role === 'CLIENT').length);
    setElement('stockUsersCount', users.filter(u => u.role === 'GEST_STOCK').length);
    setElement('commercialUsersCount', users.filter(u => u.role === 'GEST_COMMERCIAL').length);
    setElement('adminUsersCount', users.filter(u => u.role === 'ADMIN').length);
  },
  
  /**
   * Render users based on current filter
   */
  renderUsers() {
    const usersList = document.getElementById('usersList');
    if (!usersList) return;
    
    let filteredUsers = this.state.users;
    
    if (this.state.currentUserFilter !== 'all-users') {
      filteredUsers = this.state.users.filter(u => u.role === this.state.currentUserFilter);
    }
    
    if (filteredUsers.length === 0) {
      usersList.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
              </svg>
            </div>
            <p>Aucun utilisateur trouvé</p>
          </td>
        </tr>
      `;
      return;
    }
    
    usersList.innerHTML = filteredUsers.map(user => `
      <tr>
        <td>
          <div class="d-flex align-items-center gap-2">
            <div class="user-avatar-small">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <div>
              <div class="fw-semibold">${escapeHtml(user.prenom || 'N/A')} ${escapeHtml(user.nom || '')}</div>
              <small class="text-muted">ID: ${user.id}</small>
            </div>
          </div>
        </td>
        <td>${escapeHtml(user.email || 'N/A')}</td>
        <td>${escapeHtml(user.telephone || 'N/A')}</td>
        <td>${this.getRoleBadge(user.role)}</td>
        <td>${formatDate(user.date_inscription)}</td>
        <td>
          <div class="btn-group-sm">
            <button class="btn-icon" onclick="AdminDashboard.editUser(${user.id})" title="Modifier">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="btn-icon btn-icon-danger" onclick="AdminDashboard.deleteUser(${user.id})" title="Supprimer">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  },
  
  /**
   * Apply user filter
   */
  applyUserFilter() {
    this.renderUsers();
  },
  
  /**
   * Load products section
   */
  async loadProducts() {
    const productsList = document.getElementById('productsList');
    if (!productsList) return;
    
    showLoading('products-section');
    
    try {
      const products = await this.fetchAPI('/produits/');
      this.state.products = products || [];
      
      if (products.length === 0) {
        productsList.innerHTML = `
          <tr>
            <td colspan="6" class="empty-state">
              <div class="empty-state-icon">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                </svg>
              </div>
              <p>Aucun produit disponible</p>
            </td>
          </tr>
        `;
        return;
      }
      
      productsList.innerHTML = products.map(product => {
        const stockValue = (product.prix_unitaire || 0) * (product.quantite_stock || 0);
        const stockStatus = this.getStockStatus(product.quantite_stock);
        
        return `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <div class="product-image-small">
                  ${product.image_url ? 
                    `<img src="${product.image_url}" alt="${escapeHtml(product.nom)}">` : 
                    `<svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                    </svg>`
                  }
                </div>
                <div>
                  <div class="fw-semibold">${escapeHtml(product.nom)}</div>
                  <small class="text-muted">ID: ${product.id}</small>
                </div>
              </div>
            </td>
            <td>${escapeHtml(product.categorie || 'N/A')}</td>
            <td>
              ${stockStatus}
              <small class="text-muted d-block">${product.quantite_stock || 0} unités</small>
            </td>
            <td class="fw-semibold">${formatCurrency(product.prix_unitaire || 0)}</td>
            <td class="fw-semibold text-info">${formatCurrency(stockValue)}</td>
            <td>
              <div class="btn-group-sm">
                <button class="btn-icon" onclick="AdminDashboard.editProduct(${product.id})" title="Modifier">
                  <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="btn-icon btn-icon-danger" onclick="AdminDashboard.deleteProduct(${product.id})" title="Supprimer">
                  <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
      
    } catch (error) {
      console.error('Error loading products:', error);
      showToast('Erreur lors du chargement des produits', 'error');
    } finally {
      hideLoading('products-section');
    }
  },
  
  /**
   * Load stocks section
   */
  async loadStocks() {
    const stocksList = document.getElementById('stocksList');
    if (!stocksList) return;
    
    showLoading('stocks-section');
    
    try {
      const products = await this.fetchAPI('/produits/');
      this.state.stocks = products || [];
      
      // Update filter counts
      this.updateStockFilterCounts();
      
      // Render stocks
      this.renderStocks();
      
    } catch (error) {
      console.error('Error loading stocks:', error);
      showToast('Erreur lors du chargement des stocks', 'error');
    } finally {
      hideLoading('stocks-section');
    }
  },
  
  /**
   * Update stock filter counts
   */
  updateStockFilterCounts() {
    const { stocks } = this.state;
    
    setElement('allStocksCount', stocks.length);
    setElement('inStockCount', stocks.filter(s => s.quantite_stock >= 10).length);
    setElement('lowStockCount', stocks.filter(s => s.quantite_stock > 0 && s.quantite_stock < 10).length);
    setElement('outOfStockCount', stocks.filter(s => s.quantite_stock === 0).length);
  },
  
  /**
   * Render stocks based on current filter
   */
  renderStocks() {
    const stocksList = document.getElementById('stocksList');
    if (!stocksList) return;
    
    let filteredStocks = this.state.stocks;
    
    if (this.state.currentStockFilter === 'in-stock') {
      filteredStocks = this.state.stocks.filter(s => s.quantite_stock >= 10);
    } else if (this.state.currentStockFilter === 'low-stock') {
      filteredStocks = this.state.stocks.filter(s => s.quantite_stock > 0 && s.quantite_stock < 10);
    } else if (this.state.currentStockFilter === 'out-of-stock') {
      filteredStocks = this.state.stocks.filter(s => s.quantite_stock === 0);
    }
    
    if (filteredStocks.length === 0) {
      stocksList.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              </svg>
            </div>
            <p>Aucun stock trouvé</p>
          </td>
        </tr>
      `;
      return;
    }
    
    stocksList.innerHTML = filteredStocks.map(product => {
      const stockValue = (product.prix_unitaire || 0) * (product.quantite_stock || 0);
      const stockStatus = this.getStockStatus(product.quantite_stock);
      
      return `
        <tr>
          <td class="fw-semibold">${escapeHtml(product.nom)}</td>
          <td>
            <div class="fw-semibold">${product.quantite_stock || 0}</div>
            <small class="text-muted">unités</small>
          </td>
          <td>${stockStatus}</td>
          <td>${product.date_recolte ? formatDate(product.date_recolte) : 'N/A'}</td>
          <td class="fw-semibold text-info">${formatCurrency(stockValue)}</td>
          <td>
            <button class="btn-icon" onclick="AdminDashboard.viewStockHistory(${product.id})" title="Historique">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },
  
  /**
   * Apply stock filter
   */
  applyStockFilter() {
    this.renderStocks();
  },
  
  /**
   * Load orders section
   */
  async loadOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    showLoading('orders-section');
    
    try {
      const orders = await this.fetchAPI('/commandes/');
      this.state.orders = orders || [];
      
      if (orders.length === 0) {
        ordersList.innerHTML = `
          <tr>
            <td colspan="6" class="empty-state">
              <div class="empty-state-icon">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                </svg>
              </div>
              <p>Aucune commande trouvée</p>
            </td>
          </tr>
        `;
        return;
      }
      
      ordersList.innerHTML = orders.map(order => `
        <tr>
          <td class="fw-semibold">#${order.id}</td>
          <td>
            <div class="fw-semibold">${escapeHtml(order.client?.prenom || 'Client')} ${escapeHtml(order.client?.nom || '')}</div>
            <small class="text-muted">${escapeHtml(order.client?.email || 'N/A')}</small>
          </td>
          <td>${formatDate(order.date_commande)}</td>
          <td class="fw-semibold">${formatCurrency(order.montant_total || 0)}</td>
          <td>${this.getStatusBadge(order.statut)}</td>
          <td>
            <button class="btn-icon" onclick="AdminDashboard.viewOrderDetails(${order.id})" title="Voir détails">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </td>
        </tr>
      `).join('');
      
    } catch (error) {
      console.error('Error loading orders:', error);
      showToast('Erreur lors du chargement des commandes', 'error');
    } finally {
      hideLoading('orders-section');
    }
  },
  
  /**
   * Load reports section
   */
  loadReports() {
    showToast('Section rapports chargée', 'info');
  },
  
  /**
   * Refresh current section
   */
  async refreshCurrentSection() {
    const activeNav = document.querySelector('[data-section].active');
    if (activeNav) {
      await this.loadSectionData(activeNav.dataset.section);
    }
  },
  
  /**
   * Show add user modal (placeholder)
   */
  showAddUserModal() {
    showToast('Fonctionnalité en développement', 'info');
  },
  
  /**
   * Show add product modal (placeholder)
   */
  showAddProductModal() {
    showToast('Fonctionnalité en développement', 'info');
  },
  
  /**
   * Edit user
   * @param {number} userId - User ID
   */
  editUser(userId) {
    const user = this.state.users.find(u => u.id === userId);
    if (!user) return;
    
    showToast(`Édition de ${user.prenom} ${user.nom} en développement`, 'info');
  },
  
  /**
   * Delete user
   * @param {number} userId - User ID
   */
  async deleteUser(userId) {
    const user = this.state.users.find(u => u.id === userId);
    if (!user) return;
    
    if (!confirm(`Voulez-vous vraiment supprimer l'utilisateur ${user.prenom} ${user.nom} ?`)) {
      return;
    }
    
    showLoading('users-section');
    
    try {
      const response = await fetch(`${API_URL}/utilisateurs/${userId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getToken()}`
        }
      });
      
      if (response.ok) {
        showToast('Utilisateur supprimé avec succès', 'success');
        await this.loadUsers();
        await this.loadOverview();
      } else {
        throw new Error('Failed to delete user');
      }
      
    } catch (error) {
      console.error('Error deleting user:', error);
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      hideLoading('users-section');
    }
  },
  
  /**
   * Edit product
   * @param {number} productId - Product ID
   */
  editProduct(productId) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product) return;
    
    showToast(`Édition de ${product.nom} en développement`, 'info');
  },
  
  /**
   * Delete product
   * @param {number} productId - Product ID
   */
  async deleteProduct(productId) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product) return;
    
    if (!confirm(`Voulez-vous vraiment supprimer le produit ${product.nom} ?`)) {
      return;
    }
    
    showLoading('products-section');
    
    try {
      const response = await fetch(`${API_URL}/produits/${productId}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${getToken()}`
        }
      });
      
      if (response.ok) {
        showToast('Produit supprimé avec succès', 'success');
        await this.loadProducts();
        await this.loadOverview();
      } else {
        throw new Error('Failed to delete product');
      }
      
    } catch (error) {
      console.error('Error deleting product:', error);
      showToast('Erreur lors de la suppression', 'error');
    } finally {
      hideLoading('products-section');
    }
  },
  
  /**
   * View order details
   * @param {number} orderId - Order ID
   */
  viewOrderDetails(orderId) {
    const order = this.state.orders.find(o => o.id === orderId);
    if (!order) return;
    
    const details = order.details?.map(d => 
      `${d.produit?.nom || 'Produit'} x${d.quantite} = ${formatCurrency(d.prix_unitaire * d.quantite)}`
    ).join('\n') || 'Aucun détail';
    
    alert(`Commande #${orderId}\n\nClient: ${order.client?.prenom || 'N/A'} ${order.client?.nom || ''}\nDate: ${formatDate(order.date_commande)}\nMontant: ${formatCurrency(order.montant_total)}\nStatut: ${order.statut}\n\nDétails:\n${details}`);
  },
  
  /**
   * View stock history
   * @param {number} productId - Product ID
   */
  viewStockHistory(productId) {
    const product = this.state.stocks.find(p => p.id === productId);
    if (!product) return;
    
    showToast(`Historique de ${product.nom} en développement`, 'info');
  },
  
  /**
   * Generate report (placeholder)
   */
  generateReport() {
    showToast('Génération de rapport en développement', 'info');
  },
  
  /**
   * Download user report (placeholder)
   */
  downloadUserReport() {
    showToast('Export rapport utilisateurs en développement', 'info');
  },
  
  /**
   * Download sales report (placeholder)
   */
  downloadSalesReport() {
    showToast('Export rapport ventes en développement', 'info');
  },
  
  /**
   * Download stock report (placeholder)
   */
  downloadStockReport() {
    showToast('Export rapport stock en développement', 'info');
  },
  
  /**
   * Download global report (placeholder)
   */
  downloadGlobalReport() {
    showToast('Export rapport global en développement', 'info');
  },
  
  /**
   * Get role badge HTML
   * @param {string} role - Role value
   * @returns {string} Badge HTML
   */
  getRoleBadge(role) {
    const badges = {
      'CLIENT': '<span class="badge badge-info">Client</span>',
      'GEST_STOCK': '<span class="badge badge-success">Gest. Stock</span>',
      'GEST_COMMERCIAL': '<span class="badge badge-warning">Gest. Commercial</span>',
      'ADMIN': '<span class="badge badge-danger">Admin</span>'
    };
    return badges[role] || `<span class="badge badge-secondary">${role}</span>`;
  },
  
  /**
   * Get status badge HTML
   * @param {string} status - Status value
   * @returns {string} Badge HTML
   */
  getStatusBadge(status) {
    const badges = {
      'EN_ATTENTE': '<span class="badge badge-warning">En attente</span>',
      'LIVREE': '<span class="badge badge-success">Livrée</span>',
      'CONFIRMEE': '<span class="badge badge-success">Confirmée</span>',
      'ANNULEE': '<span class="badge badge-danger">Annulée</span>',
      'EN_COURS': '<span class="badge badge-info">En cours</span>'
    };
    return badges[status] || `<span class="badge badge-secondary">${status}</span>`;
  },
  
  /**
   * Get stock status badge
   * @param {number} quantity - Stock quantity
   * @returns {string} Status badge HTML
   */
  getStockStatus(quantity) {
    if (quantity === 0) {
      return '<span class="badge badge-danger">Rupture</span>';
    } else if (quantity < 10) {
      return '<span class="badge badge-warning">Stock bas</span>';
    } else {
      return '<span class="badge badge-success">En stock</span>';
    }
  },
  
  /**
   * Fetch data from API
   * @param {string} endpoint - API endpoint
   * @returns {Promise<any>} Response data
   */
  async fetchAPI(endpoint) {
    const token = getToken();
    
    if (!token) {
      throw new Error('No authentication token');
    }
    
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    return response.json();
  },
  
  /**
   * Logout user
   */
  logout() {
    if (confirm('Voulez-vous vraiment vous déconnecter ?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      showToast('Déconnexion réussie', 'success');
      setTimeout(() => window.location.href = 'admin-login.html', 1000);
    }
  }
};

// ===== INITIALIZE ON DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
  AdminDashboard.init();
});
