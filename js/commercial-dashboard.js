/* ============================================
   MOKPOKPO - COMMERCIAL DASHBOARD LOGIC
   Modern, Optimized, Clean Architecture
   ============================================ */

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// ===== STATE MANAGEMENT =====
const CommercialDashboard = {
  state: {
    products: [],
    orders: [],
    reservations: [],
    currentFilter: 'all',
    currentReservationFilter: 'all-reservations',
    isLoading: false
  },
  
  /**
   * Initialize the dashboard
   */
  async init() {
    console.log('?? Commercial Dashboard Initializing...');
    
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
    
    console.log('? Commercial Dashboard Ready');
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
      setTimeout(() => window.location.href = 'commercial-login.html', 1500);
      return false;
    }
    
    if (user.role !== 'GEST_COMMERCIAL') {
      showToast('Accès réservé aux gestionnaires commerciaux.', 'error');
      setTimeout(() => window.location.href = 'index.html', 1500);
      return false;
    }
    
    // Update user info in UI
    setElement('userName', user.prenom || 'Commercial');
    setElement('userNameNav', user.prenom || 'Commercial');
    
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
    
    // Order Filters
    const filterChips = document.querySelectorAll('.filter-chip[data-filter]');
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        // Only update filters in the same group
        const isReservationFilter = chip.dataset.filter.includes('reservations') || 
                                      chip.dataset.filter === 'CONFIRMEE';
        
        if (isReservationFilter) {
          document.querySelectorAll('.filter-chip[data-filter]').forEach(c => {
            if (c.dataset.filter.includes('reservations') || c.dataset.filter === 'CONFIRMEE' || 
                c.dataset.filter === 'EN_ATTENTE' || c.dataset.filter === 'ANNULEE') {
              c.classList.remove('active');
            }
          });
          chip.classList.add('active');
          this.state.currentReservationFilter = chip.dataset.filter;
          this.applyReservationFilter();
        } else {
          document.querySelectorAll('.filter-chip[data-filter]').forEach(c => {
            if (!c.dataset.filter.includes('reservations') && c.dataset.filter !== 'CONFIRMEE') {
              c.classList.remove('active');
            }
          });
          chip.classList.add('active');
          this.state.currentFilter = chip.dataset.filter;
          this.applyOrderFilter();
        }
      });
    });
    
    // Sales date filters
    this.initSalesDateFilters();
  },
  
  /**
   * Switch between sections
   * @param {string} sectionName - Section to show
   */
  switchSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(section => {
      section.style.display = 'none';
    });
    
    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
      targetSection.style.display = 'block';
    }
    
    // Update navigation active state
    document.querySelectorAll('[data-section]').forEach(item => {
      item.classList.remove('active');
      if (item.dataset.section === sectionName) {
        item.classList.add('active');
      }
    });
    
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
      case 'products':
        await this.loadProducts();
        break;
      case 'orders':
        await this.loadOrders();
        break;
      case 'reservations':
        await this.loadReservations();
        break;
      case 'sales':
        this.initSalesDateFilters();
        break;
      case 'predictions':
        await this.loadSalesPredictions();
        break;
    }
  },
  
  /**
   * Load all initial data
   */
  async loadAllData() {
    showLoading('overview-section');
    
    try {
      const [products, orders, reservations] = await Promise.all([
        this.fetchAPI('/produits/'),
        this.fetchAPI('/commandes/'),
        this.fetchAPI('/reservations/')
      ]);
      
      this.state.products = products || [];
      this.state.orders = orders || [];
      this.state.reservations = reservations || [];
      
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
    const { products, orders, reservations } = this.state;
    
    // Total products
    setElement('totalProducts', products.length);
    
    // Pending orders
    const pendingOrders = orders.filter(o => o.statut === 'EN_ATTENTE');
    setElement('totalOrders', pendingOrders.length);
    
    // Show/hide badge
    const ordersBadge = document.getElementById('ordersBadge');
    if (ordersBadge) {
      if (pendingOrders.length > 0) {
        ordersBadge.textContent = pendingOrders.length;
        ordersBadge.style.display = 'inline-flex';
      } else {
        ordersBadge.style.display = 'none';
      }
    }
    
    // Pending reservations
    const pendingReservations = reservations.filter(r => r.statut === 'EN_ATTENTE');
    setElement('totalReservations', pendingReservations.length);
    
    // Show/hide badge
    const reservationsBadge = document.getElementById('reservationsBadge');
    if (reservationsBadge) {
      if (pendingReservations.length > 0) {
        reservationsBadge.textContent = pendingReservations.length;
        reservationsBadge.style.display = 'inline-flex';
      } else {
        reservationsBadge.style.display = 'none';
      }
    }
    
    // Monthly sales (calculate total from current month orders)
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthlySales = orders
      .filter(o => {
        const orderDate = new Date(o.date_commande);
        return orderDate.getMonth() === currentMonth && 
               orderDate.getFullYear() === currentYear &&
               o.statut !== 'ANNULEE';
      })
      .reduce((sum, o) => sum + (parseFloat(o.montant_total) || 0), 0);
    
    setElement('monthlySales', formatCurrency(monthlySales));
  },
  
  /**
   * Render recent activity
   */
  renderRecentActivity() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    const { orders, reservations } = this.state;
    
    // Combine orders and reservations
    const activities = [
      ...orders.slice(0, 5).map(o => ({
        date: o.date_commande,
        type: 'Commande',
        client: o.client?.prenom || 'Client',
        montant: o.montant_total,
        statut: o.statut
      })),
      ...reservations.slice(0, 5).map(r => ({
        date: r.date_reservation,
        type: 'Réservation',
        client: r.client?.prenom || 'Client',
        montant: r.montant_total || 0,
        statut: r.statut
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
          <span class="badge ${activity.type === 'Commande' ? 'badge-info' : 'badge-warning'}">
            ${activity.type}
          </span>
        </td>
        <td>${escapeHtml(activity.client)}</td>
        <td>${formatCurrency(activity.montant)}</td>
        <td>${this.getStatusBadge(activity.statut)}</td>
      </tr>
    `).join('');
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
            <td colspan="5" class="empty-state">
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
                  <small class="text-muted">${escapeHtml(product.categorie || 'N/A')}</small>
                </div>
              </div>
            </td>
            <td>
              ${stockStatus}
              <small class="text-muted d-block">${product.quantite_stock || 0} unités</small>
            </td>
            <td class="fw-semibold">${formatCurrency(product.prix_unitaire || 0)}</td>
            <td class="fw-semibold text-info">${formatCurrency(stockValue)}</td>
            <td>
              <button class="btn-icon" onclick="CommercialDashboard.editProductPrice(${product.id})" title="Modifier prix">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
              </button>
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
   * Load orders section
   */
  async loadOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    showLoading('orders-section');
    
    try {
      const orders = await this.fetchAPI('/commandes/');
      this.state.orders = orders || [];
      
      // Update filter counts
      this.updateOrderFilterCounts();
      
      // Render orders
      this.renderOrders();
      
    } catch (error) {
      console.error('Error loading orders:', error);
      showToast('Erreur lors du chargement des commandes', 'error');
    } finally {
      hideLoading('orders-section');
    }
  },
  
  /**
   * Update order filter counts
   */
  updateOrderFilterCounts() {
    const { orders } = this.state;
    
    setElement('allOrdersCount', orders.length);
    setElement('pendingOrdersCount', orders.filter(o => o.statut === 'EN_ATTENTE').length);
    setElement('deliveredOrdersCount', orders.filter(o => o.statut === 'LIVREE').length);
    setElement('cancelledOrdersCount', orders.filter(o => o.statut === 'ANNULEE').length);
  },
  
  /**
   * Render orders based on current filter
   */
  renderOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;
    
    let filteredOrders = this.state.orders;
    
    if (this.state.currentFilter !== 'all') {
      filteredOrders = this.state.orders.filter(o => o.statut === this.state.currentFilter);
    }
    
    if (filteredOrders.length === 0) {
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
    
    ordersList.innerHTML = filteredOrders.map(order => `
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
          <div class="btn-group-sm">
            ${order.statut === 'EN_ATTENTE' ? `
              <button class="btn-icon btn-icon-success" onclick="CommercialDashboard.updateOrderStatus(${order.id}, 'LIVREE')" title="Marquer comme livrée">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </button>
            ` : ''}
            <button class="btn-icon" onclick="CommercialDashboard.viewOrderDetails(${order.id})" title="Voir détails">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  },
  
  /**
   * Apply order filter
   */
  applyOrderFilter() {
    this.renderOrders();
  },
  
  /**
   * Load reservations section
   */
  async loadReservations() {
    const reservationsList = document.getElementById('reservationsList');
    if (!reservationsList) return;
    
    showLoading('reservations-section');
    
    try {
      const reservations = await this.fetchAPI('/reservations/');
      this.state.reservations = reservations || [];
      
      // Update filter counts
      this.updateReservationFilterCounts();
      
      // Render reservations
      this.renderReservations();
      
    } catch (error) {
      console.error('Error loading reservations:', error);
      showToast('Erreur lors du chargement des réservations', 'error');
    } finally {
      hideLoading('reservations-section');
    }
  },
  
  /**
   * Update reservation filter counts
   */
  updateReservationFilterCounts() {
    const { reservations } = this.state;
    
    setElement('allReservationsCount', reservations.length);
    setElement('pendingReservationsCount', reservations.filter(r => r.statut === 'EN_ATTENTE').length);
    setElement('confirmedReservationsCount', reservations.filter(r => r.statut === 'CONFIRMEE').length);
    setElement('cancelledReservationsCount', reservations.filter(r => r.statut === 'ANNULEE').length);
  },
  
  /**
   * Render reservations based on current filter
   */
  renderReservations() {
    const reservationsList = document.getElementById('reservationsList');
    if (!reservationsList) return;
    
    let filteredReservations = this.state.reservations;
    
    if (this.state.currentReservationFilter !== 'all-reservations') {
      filteredReservations = this.state.reservations.filter(r => r.statut === this.state.currentReservationFilter);
    }
    
    if (filteredReservations.length === 0) {
      reservationsList.innerHTML = `
        <tr>
          <td colspan="7" class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                <line x1="16" y1="2" x2="16" y2="6"></line>
                <line x1="8" y1="2" x2="8" y2="6"></line>
                <line x1="3" y1="10" x2="21" y2="10"></line>
              </svg>
            </div>
            <p>Aucune réservation trouvée</p>
          </td>
        </tr>
      `;
      return;
    }
    
    reservationsList.innerHTML = filteredReservations.map(reservation => `
      <tr>
        <td>
          <div class="fw-semibold">${escapeHtml(reservation.client?.prenom || 'Client')} ${escapeHtml(reservation.client?.nom || '')}</div>
          <small class="text-muted">${escapeHtml(reservation.client?.email || 'N/A')}</small>
        </td>
        <td>${escapeHtml(reservation.produit?.nom || 'N/A')}</td>
        <td class="fw-semibold">${reservation.quantite || 0}</td>
        <td>${formatDate(reservation.date_reservation)}</td>
        <td>${formatDate(reservation.date_recuperation_souhaitee)}</td>
        <td>${this.getStatusBadge(reservation.statut)}</td>
        <td>
          <div class="btn-group-sm">
            ${reservation.statut === 'EN_ATTENTE' ? `
              <button class="btn-icon btn-icon-success" onclick="CommercialDashboard.updateReservationStatus(${reservation.id}, 'CONFIRMEE')" title="Confirmer">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </button>
              <button class="btn-icon btn-icon-danger" onclick="CommercialDashboard.updateReservationStatus(${reservation.id}, 'ANNULEE')" title="Annuler">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            ` : ''}
            <button class="btn-icon" onclick="CommercialDashboard.viewReservationDetails(${reservation.id})" title="Voir détails">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  },
  
  /**
   * Apply reservation filter
   */
  applyReservationFilter() {
    this.renderReservations();
  },
  
  /**
   * Initialize sales date filters
   */
  initSalesDateFilters() {
    const today = new Date().toISOString().split('T')[0];
    const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    
    const startDate = document.getElementById('startDate');
    const endDate = document.getElementById('endDate');
    
    if (startDate) startDate.value = firstDay;
    if (endDate) endDate.value = today;
  },
  
  /**
   * Load sales statistics
   */
  async loadSalesStats() {
    const startDate = document.getElementById('startDate')?.value;
    const endDate = document.getElementById('endDate')?.value;
    const salesStatsList = document.getElementById('salesStatsList');
    
    if (!startDate || !endDate) {
      showToast('Veuillez sélectionner une période', 'warning');
      return;
    }
    
    if (!salesStatsList) return;
    
    showLoading('sales-section');
    
    try {
      // Filter orders by date range
      const filteredOrders = this.state.orders.filter(order => {
        const orderDate = new Date(order.date_commande);
        return orderDate >= new Date(startDate) && 
               orderDate <= new Date(endDate) &&
               order.statut !== 'ANNULEE';
      });
      
      // Group by product
      const salesByProduct = {};
      
      filteredOrders.forEach(order => {
        order.details?.forEach(detail => {
          const productId = detail.produit_id;
          if (!salesByProduct[productId]) {
            salesByProduct[productId] = {
              nom: detail.produit?.nom || 'Produit',
              quantite: 0,
              prix: detail.prix_unitaire || 0,
              total: 0
            };
          }
          salesByProduct[productId].quantite += detail.quantite || 0;
          salesByProduct[productId].total += (detail.prix_unitaire || 0) * (detail.quantite || 0);
        });
      });
      
      const salesData = Object.values(salesByProduct);
      
      if (salesData.length === 0) {
        salesStatsList.innerHTML = `
          <tr>
            <td colspan="5" class="empty-state">
              <div class="empty-state-icon">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="12" y1="20" x2="12" y2="10"></line>
                  <line x1="18" y1="20" x2="18" y2="4"></line>
                  <line x1="6" y1="20" x2="6" y2="16"></line>
                </svg>
              </div>
              <p>Aucune vente pour cette période</p>
            </td>
          </tr>
        `;
        return;
      }
      
      // Sort by total (descending)
      salesData.sort((a, b) => b.total - a.total);
      
      salesStatsList.innerHTML = salesData.map(sale => `
        <tr>
          <td class="fw-semibold">${escapeHtml(sale.nom)}</td>
          <td>${sale.quantite}</td>
          <td>${formatCurrency(sale.prix)}</td>
          <td class="fw-semibold text-success">${formatCurrency(sale.total)}</td>
          <td>
            <div class="stat-trend stat-trend-positive">
              <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                <polyline points="17 6 23 6 23 12"></polyline>
              </svg>
            </div>
          </td>
        </tr>
      `).join('');
      
    } catch (error) {
      console.error('Error loading sales stats:', error);
      showToast('Erreur lors du chargement des statistiques', 'error');
    } finally {
      hideLoading('sales-section');
    }
  },
  
  /**
   * Load sales predictions
   */
  async loadSalesPredictions() {
    const salesPredictionsList = document.getElementById('salesPredictionsList');
    if (!salesPredictionsList) return;
    
    showLoading('predictions-section');
    
    try {
      // Placeholder for AI predictions
      // TODO: Implement AI predictions API call when available
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      salesPredictionsList.innerHTML = `
        <div class="alert alert-info">
          <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 20px; height: 20px; display: inline-block; margin-right: 8px;">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <strong>Fonctionnalité en développement</strong><br>
          Les prédictions IA seront disponibles prochainement.
        </div>
      `;
      
    } catch (error) {
      console.error('Error loading predictions:', error);
      showToast('Erreur lors du chargement des prédictions', 'error');
    } finally {
      hideLoading('predictions-section');
    }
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
   * Update order status
   * @param {number} orderId - Order ID
   * @param {string} newStatus - New status
   */
  async updateOrderStatus(orderId, newStatus) {
    if (!confirm(`Confirmer le changement de statut ?`)) {
      return;
    }
    
    showLoading('orders-section');
    
    try {
      const response = await fetch(`${API_URL}/commandes/${orderId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ statut: newStatus })
      });
      
      if (response.ok) {
        showToast('Statut mis à jour avec succès', 'success');
        await this.loadOrders();
        await this.loadOverview();
      } else {
        throw new Error('Failed to update order status');
      }
      
    } catch (error) {
      console.error('Error updating order:', error);
      showToast('Erreur lors de la mise à jour', 'error');
    } finally {
      hideLoading('orders-section');
    }
  },
  
  /**
   * Update reservation status
   * @param {number} reservationId - Reservation ID
   * @param {string} newStatus - New status
   */
  async updateReservationStatus(reservationId, newStatus) {
    const action = newStatus === 'CONFIRMEE' ? 'confirmer' : 'annuler';
    if (!confirm(`Voulez-vous vraiment ${action} cette réservation ?`)) {
      return;
    }
    
    showLoading('reservations-section');
    
    try {
      const response = await fetch(`${API_URL}/reservations/${reservationId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ statut: newStatus })
      });
      
      if (response.ok) {
        showToast('Statut mis à jour avec succès', 'success');
        await this.loadReservations();
        await this.loadOverview();
      } else {
        throw new Error('Failed to update reservation status');
      }
      
    } catch (error) {
      console.error('Error updating reservation:', error);
      showToast('Erreur lors de la mise à jour', 'error');
    } finally {
      hideLoading('reservations-section');
    }
  },
  
  /**
   * Edit product price
   * @param {number} productId - Product ID
   */
  async editProductPrice(productId) {
    const product = this.state.products.find(p => p.id === productId);
    if (!product) return;
    
    const newPrice = prompt(`Nouveau prix pour ${product.nom}:`, product.prix_unitaire);
    if (newPrice === null || newPrice === '') return;
    
    const priceValue = parseFloat(newPrice);
    if (isNaN(priceValue) || priceValue <= 0) {
      showToast('Prix invalide', 'error');
      return;
    }
    
    showLoading('products-section');
    
    try {
      const response = await fetch(`${API_URL}/produits/${productId}/`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${getToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prix_unitaire: priceValue })
      });
      
      if (response.ok) {
        showToast('Prix mis à jour avec succès', 'success');
        await this.loadProducts();
      } else {
        throw new Error('Failed to update price');
      }
      
    } catch (error) {
      console.error('Error updating price:', error);
      showToast('Erreur lors de la mise à jour du prix', 'error');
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
   * View reservation details
   * @param {number} reservationId - Reservation ID
   */
  viewReservationDetails(reservationId) {
    const reservation = this.state.reservations.find(r => r.id === reservationId);
    if (!reservation) return;
    
    alert(`Réservation #${reservationId}\n\nClient: ${reservation.client?.prenom || 'N/A'} ${reservation.client?.nom || ''}\nProduit: ${reservation.produit?.nom || 'N/A'}\nQuantité: ${reservation.quantite}\nDate réservation: ${formatDate(reservation.date_reservation)}\nDate récupération: ${formatDate(reservation.date_recuperation_souhaitee)}\nStatut: ${reservation.statut}`);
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
      setTimeout(() => window.location.href = 'commercial-login.html', 1000);
    }
  }
};

// ===== INITIALIZE ON DOM READY =====
document.addEventListener('DOMContentLoaded', () => {
  CommercialDashboard.init();
});
