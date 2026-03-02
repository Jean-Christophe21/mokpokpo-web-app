/* ============================================
   MOKPOKPO - CLIENT DASHBOARD LOGIC
   Modern, Optimized, Clean Architecture
   ============================================ */

const API_URL = 'https://bd-mokpokokpo.onrender.com';

// ===== CLIENT DASHBOARD OBJECT =====
const ClientDashboard = {
  state: {
    user: null,
    orders: [],
    cart: [],
    currentOrderFilter: 'all',
    isEditingProfile: false
  },
  
  /**
   * Initialize the dashboard
   */
  async init() {
    console.log('?? Client Dashboard Initializing...');
    
    if (!this.checkAuth()) return;
    this.setupUI();
    await this.loadAllData();
    
    setInterval(() => this.refreshData(), 30000);
    
    console.log('? Client Dashboard Ready');
  },
  
  /**
   * Check user authentication and role
   */
  checkAuth() {
    const token = getToken();
    const user = getCurrentUser();
    
    if (!token || !user) {
      showToast('Session expirée. Reconnexion nécessaire.', 'error');
      setTimeout(() => window.location.href = 'login.html', 1500);
      return false;
    }
    
    if (user.role !== 'CLIENT') {
      showToast('Accès réservé aux clients.', 'error');
      setTimeout(() => window.location.href = 'index.html', 1500);
      return false;
    }
    
    this.state.user = user;
    setElement('dashboardUserName', user.prenom || 'Client');
    setElement('userNameDisplay', user.prenom || 'Mon Compte');
    setElement('dashboardUserEmail', user.email || '');
    
    return true;
  },
  
  /**
   * Setup UI event listeners
   */
  setupUI() {
    document.querySelectorAll('[data-section]').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        this.switchSection(item.dataset.section);
      });
    });
    
    if (window.location.hash) {
      this.switchSection(window.location.hash.substring(1));
    }
  },
  
  /**
   * Switch between sections
   */
  switchSection(sectionName) {
    document.querySelectorAll('[data-section]').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`)?.classList.add('active');
    
    if (sectionName === 'overview') {
      document.querySelectorAll('.dashboard-section').forEach(s => s.classList.add('d-none'));
      document.getElementById('overview-section')?.classList.remove('d-none');
    } else {
      document.querySelectorAll('.dashboard-section').forEach(s => s.classList.add('d-none'));
      document.getElementById(`${sectionName}-section`)?.classList.remove('d-none');
    }
    
    window.location.hash = sectionName;
    
    if (sectionName === 'cart') this.loadCartSection();
    if (sectionName === 'profile') this.loadProfile();
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },
  
  /**
   * Load all initial data
   */
  async loadAllData() {
    await Promise.all([
      this.loadOrders(),
      this.updateCartStats()
    ]);
    this.updateStats();
    this.loadProfile();
  },
  
  /**
   * Refresh data
   */
  async refreshData() {
    await this.loadOrders();
    this.updateCartStats();
    this.updateStats();
  },
  
  // ===== ORDERS MANAGEMENT =====
  
  /**
   * Load user orders from API
   */
  async loadOrders() {
    const token = getToken();
    if (!token || !this.state.user) return;
    
    try {
      const response = await fetch(`${API_URL}/commandes/user/${this.state.user.id}`, {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/json'
        }
      });
      
      if (!response.ok) throw new Error('API Error');
      
      this.state.orders = await response.json();
      console.log('?? Orders loaded:', this.state.orders.length);
      
      this.renderRecentOrders();
      this.renderOrdersHistory();
      this.updateOrderFilters();
      
    } catch (error) {
      console.error('? Error loading orders:', error);
      this.state.orders = [];
    }
  },
  
  /**
   * Update statistics cards
   */
  updateStats() {
    const orders = this.state.orders;
    
    setElement('totalOrders', orders.length || 0);
    
    const totalSpent = orders.reduce((sum, o) => sum + (parseFloat(o.montant_total) || 0), 0);
    setElement('totalSpent', formatCurrency(totalSpent).replace(' CFA', ''));
    
    this.updateCartStats();
  },
  
  /**
   * Render recent orders (last 5)
   */
  renderRecentOrders() {
    const container = document.getElementById('recentOrdersList');
    if (!container) return;
    
    if (this.state.orders.length === 0) {
      container.innerHTML = this.getEmptyStateHTML('orders', 'recent');
      return;
    }
    
    const recent = this.state.orders.slice(-5).reverse();
    container.innerHTML = recent.map(order => this.createOrderRow(order, false)).join('');
  },
  
  /**
   * Render full orders history
   */
  renderOrdersHistory() {
    const tbody = document.getElementById('ordersHistoryList');
    if (!tbody) return;
    
    const filtered = this.state.currentOrderFilter === 'all' 
      ? this.state.orders 
      : this.state.orders.filter(o => o.statut === this.state.currentOrderFilter);
    
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5">${this.getEmptyStateHTML('orders', 'filter')}</td></tr>`;
      return;
    }
    
    tbody.innerHTML = filtered.reverse().map(order => this.createOrderRow(order, true)).join('');
  },
  
  /**
   * Create order row HTML
   */
  createOrderRow(order, isTable = false) {
    const status = this.getOrderStatus(order.statut);
    const date = formatDate(order.date_commande || order.created_at);
    const orderId = order.id || order.id_commande;
    const amount = formatCurrency(order.montant_total || 0);
    
    if (isTable) {
      return `
        <tr>
          <td><strong>#${orderId}</strong></td>
          <td>${date}</td>
          <td>
            <span class="badge badge-info">${order.nb_produits || '?'} produit(s)</span>
          </td>
          <td><strong>${amount}</strong></td>
          <td>
            <span class="badge badge-${status.variant}">
              ${status.icon} ${status.label}
            </span>
          </td>
          <td>
            <div class="action-buttons">
              <button class="btn-icon" onclick="ClientDashboard.viewOrderDetails(${orderId})" title="Voir détails">
                <svg fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    } else {
      return `
        <div class="order-summary-card">
          <div class="order-summary-header">
            <div>
              <strong>Commande #${orderId}</strong>
              <small class="text-muted d-block">${date}</small>
            </div>
            <span class="badge badge-${status.variant}">
              ${status.icon} ${status.label}
            </span>
          </div>
          <div class="order-summary-footer">
            <div>
              <small class="text-muted">Montant</small>
              <strong class="d-block text-primary">${amount}</strong>
            </div>
            <button class="btn btn-sm btn-secondary" onclick="ClientDashboard.viewOrderDetails(${orderId})">
              Détails
            </button>
          </div>
        </div>
      `;
    }
  },
  
  /**
   * Get order status configuration
   */
  getOrderStatus(status) {
    const statuses = {
      'EN_ATTENTE': { 
        label: 'En attente', 
        variant: 'warning',
        icon: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="6"></circle><polyline points="7 4 7 7 9 9"></polyline></svg>'
      },
      'EN_PREPARATION': { 
        label: 'En préparation', 
        variant: 'info',
        icon: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 2v10M10 5H4.5a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 1 0 5H3"></path></svg>'
      },
      'EN_LIVRAISON': { 
        label: 'En livraison', 
        variant: 'primary',
        icon: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="10" height="8"></rect><polygon points="11 5 14 5 16 7 16 11 11 11 11 5"></polygon></svg>'
      },
      'LIVREE': { 
        label: 'Livrée', 
        variant: 'success',
        icon: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="14 4 6 12 2 8"></polyline></svg>'
      },
      'ANNULEE': { 
        label: 'Annulée', 
        variant: 'danger',
        icon: '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="4" x2="4" y2="12"></line><line x1="4" y1="4" x2="12" y2="12"></line></svg>'
      }
    };
    return statuses[status] || statuses['EN_ATTENTE'];
  },
  
  /**
   * Update order filters counts
   */
  updateOrderFilters() {
    const counts = {
      all: this.state.orders.length,
      EN_ATTENTE: this.state.orders.filter(o => o.statut === 'EN_ATTENTE').length,
      EN_PREPARATION: this.state.orders.filter(o => o.statut === 'EN_PREPARATION').length,
      LIVREE: this.state.orders.filter(o => o.statut === 'LIVREE').length,
      ANNULEE: this.state.orders.filter(o => o.statut === 'ANNULEE').length
    };
    
    setElement('allOrdersCount', counts.all);
    setElement('pendingCount', counts.EN_ATTENTE);
    setElement('preparingCount', counts.EN_PREPARATION);
    setElement('deliveredCount', counts.LIVREE);
    setElement('cancelledCount', counts.ANNULEE);
  },
  
  /**
   * Filter orders by status
   */
  filterOrders(filter) {
    this.state.currentOrderFilter = filter;
    
    document.querySelectorAll('.filter-chip').forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === filter);
    });
    
    this.renderOrdersHistory();
  },
  
  /**
   * View order details (modal or page)
   */
  viewOrderDetails(orderId) {
    const order = this.state.orders.find(o => (o.id || o.id_commande) === orderId);
    if (!order) {
      showToast('Commande introuvable', 'error');
      return;
    }
    
    const status = this.getOrderStatus(order.statut);
    const details = `
      ?? Commande #${orderId}
      ?? Date: ${formatDate(order.date_commande || order.created_at)}
      ?? Montant: ${formatCurrency(order.montant_total || 0)}
      ?? Statut: ${status.label}
      ?? Produits: ${order.nb_produits || '?'} article(s)
    `;
    
    alert(details);
  },
  
  /**
   * Export orders to CSV
   */
  exportOrders() {
    if (this.state.orders.length === 0) {
      showToast('Aucune commande à exporter', 'warning');
      return;
    }
    
    let csv = 'N° Commande,Date,Montant,Statut\n';
    this.state.orders.forEach(order => {
      const id = order.id || order.id_commande;
      const date = formatDate(order.date_commande || order.created_at);
      const amount = order.montant_total || 0;
      const status = this.getOrderStatus(order.statut).label;
      csv += `${id},${date},${amount},${status}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `commandes_${Date.now()}.csv`;
    a.click();
    
    showToast('Export réussi', 'success');
  },
  
  // ===== CART MANAGEMENT =====
  
  /**
   * Load cart section
   */
  loadCartSection() {
    this.loadCart();
    this.renderCart();
  },
  
  /**
   * Load cart from localStorage
   */
  loadCart() {
    try {
      this.state.cart = JSON.parse(localStorage.getItem('cart') || '[]');
    } catch (error) {
      console.error('Error loading cart:', error);
      this.state.cart = [];
    }
  },
  
  /**
   * Update cart stats (count and total)
   */
  updateCartStats() {
    this.loadCart();
    
    const count = this.state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    setElement('cartItemsCount', count);
    setElement('sidebarCartCount', count);
    
    const cartBadge = document.getElementById('cartBadge');
    if (cartBadge) {
      cartBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    
    return { count, total };
  },
  
  /**
   * Render cart items
   */
  renderCart() {
    const container = document.getElementById('cartItemsList');
    const summary = document.getElementById('cartSummary');
    
    if (!container) return;
    
    if (this.state.cart.length === 0) {
      container.innerHTML = this.getEmptyStateHTML('cart');
      if (summary) summary.classList.add('d-none');
      return;
    }
    
    container.innerHTML = this.state.cart.map(item => this.createCartItemHTML(item)).join('');
    
    if (summary) {
      summary.classList.remove('d-none');
      const total = this.state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      setElement('cartSubtotal', formatCurrency(total));
      setElement('cartTotal', formatCurrency(total));
    }
  },
  
  /**
   * Create cart item HTML
   */
  createCartItemHTML(item) {
    const subtotal = (item.price || 0) * (item.quantity || 0);
    
    return `
      <div class="cart-item-row">
        <div class="cart-item-info">
          <div class="cart-item-image">
            <svg fill="none" stroke="#10b981" stroke-width="2">
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
            </svg>
          </div>
          <div class="cart-item-details">
            <strong>${item.name || 'Produit'}</strong>
            <small class="text-muted">${formatCurrency(item.price || 0)} / unité</small>
          </div>
        </div>
        <div class="cart-item-quantity">
          <button class="btn btn-sm btn-secondary" onclick="ClientDashboard.updateCartQuantity(${item.id}, -1)">?</button>
          <span class="fw-semibold px-3">${item.quantity || 0}</span>
          <button class="btn btn-sm btn-secondary" onclick="ClientDashboard.updateCartQuantity(${item.id}, 1)">+</button>
        </div>
        <div class="cart-item-subtotal">
          <strong>${formatCurrency(subtotal)}</strong>
        </div>
        <div class="cart-item-actions">
          <button class="btn-icon btn-icon-danger" onclick="ClientDashboard.removeFromCart(${item.id})" title="Supprimer">
            <svg fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
      </div>
    `;
  },
  
  /**
   * Update cart item quantity
   */
  updateCartQuantity(productId, change) {
    this.loadCart();
    const item = this.state.cart.find(i => i.id === productId);
    
    if (item) {
      item.quantity = Math.max(1, item.quantity + change);
      localStorage.setItem('cart', JSON.stringify(this.state.cart));
      this.renderCart();
      this.updateCartStats();
      
      if (typeof updateCartCount === 'function') updateCartCount();
    }
  },
  
  /**
   * Remove item from cart
   */
  removeFromCart(productId) {
    this.loadCart();
    this.state.cart = this.state.cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(this.state.cart));
    
    this.renderCart();
    this.updateCartStats();
    
    if (typeof updateCartCount === 'function') updateCartCount();
    showToast('Produit retiré du panier', 'success');
  },
  
  // ===== PROFILE MANAGEMENT =====
  
  /**
   * Load profile data
   */
  loadProfile() {
    const user = this.state.user;
    if (!user) return;
    
    setElement('profileFirstName', user.prenom || '', true);
    setElement('profileLastName', user.nom || '', true);
    setElement('profileEmail', user.email || '', true);
    setElement('profilePhone', user.telephone || '', true);
    setElement('profileAddress', user.adresse || '', true);
    setElement('profileRole', this.getRoleName(user.role), true);
    
    const memberSince = user.date_inscription ? 
      new Date(user.date_inscription).toLocaleDateString('fr-FR', { year: 'numeric', month: 'long' }) : 
      'Récemment';
    setElement('memberSince', memberSince);
    setElement('totalOrdersProfile', this.state.orders.length);
    
    const totalSpent = this.state.orders.reduce((sum, o) => sum + (o.montant_total || 0), 0);
    setElement('totalSpentProfile', formatCurrency(totalSpent).replace(' CFA', ''));
  },
  
  /**
   * Toggle edit profile mode
   */
  toggleEditProfile() {
    this.state.isEditingProfile = !this.state.isEditingProfile;
    
    const fields = ['profileFirstName', 'profileLastName', 'profilePhone', 'profileAddress'];
    fields.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.readOnly = !this.state.isEditingProfile;
    });
    
    const editActions = document.getElementById('profileEditActions');
    if (editActions) {
      editActions.classList.toggle('d-none', !this.state.isEditingProfile);
    }
    
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) {
      editBtn.innerHTML = this.state.isEditingProfile 
        ? '<svg fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> Annuler'
        : '<svg fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg> Modifier';
    }
  },
  
  /**
   * Save profile changes
   */
  async saveProfile() {
    const prenom = document.getElementById('profileFirstName')?.value || '';
    const nom = document.getElementById('profileLastName')?.value || '';
    const telephone = document.getElementById('profilePhone')?.value || '';
    const adresse = document.getElementById('profileAddress')?.value || '';
    
    if (!prenom || !nom) {
      showToast('Prénom et nom sont requis', 'error');
      return;
    }
    
    const token = getToken();
    if (!token) return;
    
    try {
      const response = await fetch(`${API_URL}/utilisateurs/${this.state.user.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prenom, nom, telephone, adresse })
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      const updatedUser = await response.json();
      this.state.user = { ...this.state.user, ...updatedUser };
      localStorage.setItem('user', JSON.stringify(this.state.user));
      
      this.toggleEditProfile();
      showToast('Profil mis à jour avec succès', 'success');
      
    } catch (error) {
      console.error('Error saving profile:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    }
  },
  
  /**
   * Cancel profile edit
   */
  cancelEditProfile() {
    this.toggleEditProfile();
    this.loadProfile();
  },
  
  /**
   * Change password
   */
  changePassword() {
    showToast('Fonctionnalité à venir', 'info');
  },
  
  // ===== HELPERS =====
  
  /**
   * Get role name in French
   */
  getRoleName(role) {
    const roles = {
      'ADMIN': 'Administrateur',
      'GEST_STOCK': 'Gestionnaire de Stock',
      'GEST_COMMERCIAL': 'Commercial',
      'CLIENT': 'Client'
    };
    return roles[role] || role;
  },
  
  /**
   * Get empty state HTML
   */
  getEmptyStateHTML(type, subtype = 'default') {
    const states = {
      orders: {
        recent: `
          <div class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2">
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
              </svg>
            </div>
            <p>Aucune commande pour le moment</p>
            <button class="btn btn-primary" onclick="window.location.href='products.html'">
              Découvrir nos produits
            </button>
          </div>
        `,
        filter: `
          <div class="empty-state">
            <div class="empty-state-icon">
              <svg fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line>
              </svg>
            </div>
            <p>Aucune commande avec ce statut</p>
          </div>
        `
      },
      cart: `
        <div class="empty-state">
          <div class="empty-state-icon">
            <svg fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="8" cy="21" r="1"/>
              <circle cx="19" cy="21" r="1"/>
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
            </svg>
          </div>
          <p>Votre panier est vide</p>
          <button class="btn btn-primary" onclick="window.location.href='products.html'">
            Découvrir nos produits
          </button>
        </div>
      `
    };
    
    return states[type]?.[subtype] || states[type] || '';
  }
};

// ===== GLOBAL FUNCTIONS =====

/**
 * Proceed to checkout
 */
function proceedToCheckout() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  if (cart.length === 0) {
    showToast('Votre panier est vide', 'warning');
    return;
  }
  window.location.href = 'checkout.html';
}

/**
 * Clear entire cart
 */
function clearCart() {
  if (!confirm('Êtes-vous sûr de vouloir vider votre panier ?')) return;
  
  localStorage.removeItem('cart');
  ClientDashboard.loadCartSection();
  ClientDashboard.updateCartStats();
  
  if (typeof updateCartCount === 'function') updateCartCount();
  showToast('Panier vidé', 'success');
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  ClientDashboard.init();
});
