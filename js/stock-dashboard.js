/* ============================================
   MOKPOKPO - STOCK DASHBOARD LOGIC
   API INTEGRATION: PRODUITS / STOCKS / LOTS / ALERTES STOCK
   ============================================ */

const STOCK_API_BASE_URL = (window.AppConfig && window.AppConfig.api && window.AppConfig.api.baseURL)
  ? window.AppConfig.api.baseURL
  : 'https://bd-mokpokokpo.onrender.com';

const StockDashboard = {
  state: {
    products: [],
    stocks: [],
    lots: [],
    stockRows: [],
    apiAlerts: [],
    alerts: [],
    movements: [],
    harvests: [],
    productStockMap: new Map(),
    currentFilter: 'all',
    currentSection: 'overview',
    isLoading: false
  },

  normalizeRole(role) {
    if (!role) return '';
    return String(role).toUpperCase().trim().replace(/^ROLE_/, '');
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
    let user = getCurrentUser();

    if (!token) {
      showToast('Session expirée. Reconnexion nécessaire.', 'error');
      setTimeout(() => window.location.href = 'stock-login.html', 1500);
      return false;
    }

    if (!user && typeof decodeJWT === 'function' && typeof extractUserFromToken === 'function') {
      const decoded = decodeJWT(token);
      if (decoded) {
        user = extractUserFromToken(decoded, decoded.email || null);
      }
    }

    const role = this.normalizeRole(user?.role);
    if (user && role && role !== 'GEST_STOCK') {
      showToast('Accès réservé aux gestionnaires de stock.', 'error');
      setTimeout(() => window.location.href = 'index.html', 1500);
      return false;
    }

    const displayName = user?.prenom || user?.nom || 'Gestionnaire';
    setElement('sidebarUserName', displayName);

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
        const parent = chip.parentElement;
        if (!parent) return;

        parent.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        this.state.currentFilter = chip.dataset.filter || 'all';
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
    this.state.currentSection = sectionName;

    document.querySelectorAll('[data-section]').forEach(item => {
      item.classList.remove('active');
    });
    document.querySelector(`[data-section="${sectionName}"]`)?.classList.add('active');

    document.querySelectorAll('.dashboard-section').forEach(section => {
      section.classList.add('d-none');
    });
    document.getElementById(`${sectionName}-section`)?.classList.remove('d-none');

    const titles = {
      overview: "Vue d'ensemble",
      stocks: 'Inventaire',
      harvests: 'Récoltes',
      movements: 'Mouvements',
      alerts: 'Alertes'
    };
    setElement('pageTitle', titles[sectionName] || 'Tableau de Bord');
    setElement('sectionBadge', titles[sectionName] || "Vue d'ensemble");

    this.loadSectionData(sectionName);

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  /**
   * Refresh current section
   */
  async refreshCurrentSection() {
    await this.loadAllData();
    await this.loadSectionData(this.state.currentSection);
    showToast('Données actualisées', 'success');
  },

  logout() {
    clearAuthData();
    window.location.href = 'stock-login.html';
  },

  /**
   * Load all initial data
   */
  async loadAllData() {
    this.state.isLoading = true;

    const errors = [];

    // Chargements indépendants pour éviter blocage global
    const loaders = [
      this.loadProducts().catch((e) => {
        this.state.products = [];
        errors.push(`Produits: ${e.message}`);
      }),
      this.loadStocks().catch((e) => {
        this.state.stocks = [];
        errors.push(`Stocks: ${e.message}`);
      }),
      this.loadLots().catch((e) => {
        this.state.lots = [];
        errors.push(`Lots: ${e.message}`);
      }),
      this.loadStockAlerts().catch((e) => {
        this.state.apiAlerts = [];
        errors.push(`Alertes: ${e.message}`);
      })
    ];

    try {
      await Promise.all(loaders);

      this.buildRelationsAndRows();
      this.hydrateAlerts();
      this.updateStats();
      this.loadHarvestOptions();

      await this.loadSectionData(this.state.currentSection);

      if (errors.length > 0) {
        console.warn('[StockDashboard] Chargement partiel:', errors);
      }
    } catch (error) {
      console.error(error);
      showToast('Erreur lors du chargement des données', 'error');
    } finally {
      this.state.isLoading = false;
    }
  },

  /**
   * Load section-specific data
   * @param {string} section - Section name
   */
  async loadSectionData(section) {
    switch (section) {
      case 'overview':
        this.renderRecentActivity(this.state.movements.slice(0, 10));
        break;
      case 'stocks':
        this.renderProducts();
        break;
      case 'harvests':
        this.renderHarvests();
        break;
      case 'movements':
        this.renderMovements();
        break;
      case 'alerts':
        this.renderAlerts(this.state.alerts);
        break;
      default:
        break;
    }
  },

  // ---------- API ----------
  async apiRequest(path, options = {}) {
    const token = getToken();
    if (!token) throw new Error('Token manquant');

    const response = await fetch(`${STOCK_API_BASE_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });

    if (!response.ok) {
      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }
      const message = payload?.detail
        ? (Array.isArray(payload.detail) ? payload.detail.map(d => d.msg).join(', ') : payload.detail)
        : `Erreur HTTP ${response.status}`;
      throw new Error(message);
    }

    if (response.status === 204) return null;
    return response.json();
  },

  async loadProducts() {
    const data = await this.apiRequest('/produits/');
    const list = Array.isArray(data) ? data : [];

    this.state.products = list.map((p) => ({
      id_produit: p.id_produit,
      nom_produit: p.nom_produit,
      type_produit: p.type_produit,
      description: p.description,
      usages: p.usages,
      prix_unitaire: parseFloat(p.prix_unitaire || 0) || 0,
      url_image: p.url_image
    }));
  },

  async loadStocks() {
    const data = await this.apiRequest('/stocks/');
    const list = Array.isArray(data) ? data : [];

    this.state.stocks = list.map((s) => ({
      id_stock: s.id_stock,
      quantite_disponible: Number(s.quantite_disponible || 0),
      seuil_minimal: Number(s.seuil_minimal || 0),
      date_derniere_mise_a_jour: s.date_derniere_mise_a_jour
    }));
  },

  async loadLots() {
    // Tentative 1: tous les lots
    try {
      const data = await this.apiRequest('/lots/?actifs_seulement=false');
      const list = Array.isArray(data) ? data : [];

      this.state.lots = list.map((l) => ({
        id_lot: l.id_lot,
        numero_lot: l.numero_lot,
        date_fabrication: l.date_fabrication,
        date_expiration: l.date_expiration,
        quantite_initiale: Number(l.quantite_initiale || 0),
        quantite_restante: Number(l.quantite_restante || 0),
        fournisseur: l.fournisseur,
        id_produit: l.id_produit,
        id_stock: l.id_stock,
        date_creation: l.date_creation,
        jours_avant_expiration: l.jours_avant_expiration,
        statut_alerte: l.statut_alerte,
        disponible: l.disponible
      }));
      return;
    } catch (_) {
      // Tentative 2: lots actifs seulement
      const data = await this.apiRequest('/lots/');
      const list = Array.isArray(data) ? data : [];

      this.state.lots = list.map((l) => ({
        id_lot: l.id_lot,
        numero_lot: l.numero_lot,
        date_fabrication: l.date_fabrication,
        date_expiration: l.date_expiration,
        quantite_initiale: Number(l.quantite_initiale || 0),
        quantite_restante: Number(l.quantite_restante || 0),
        fournisseur: l.fournisseur,
        id_produit: l.id_produit,
        id_stock: l.id_stock,
        date_creation: l.date_creation,
        jours_avant_expiration: l.jours_avant_expiration,
        statut_alerte: l.statut_alerte,
        disponible: l.disponible
      }));
    }
  },

  async loadStockAlerts() {
    const data = await this.apiRequest('/alertes-stock/');
    const list = Array.isArray(data) ? data : [];

    this.state.apiAlerts = list.map((a) => ({
      id_alerte: a.id_alerte,
      id_produit: a.id_produit,
      message: a.message,
      statut: a.statut,
      seuil_declencheur: Number(a.seuil_declencheur || 0),
      date_alerte: a.date_alerte
    }));
  },

  buildRelationsAndRows() {
    const productById = new Map(this.state.products.map((p) => [p.id_produit, p]));

    const stockToProduct = new Map();
    this.state.lots.forEach((lot) => {
      if (lot.id_stock != null && lot.id_produit != null && !stockToProduct.has(lot.id_stock)) {
        stockToProduct.set(lot.id_stock, lot.id_produit);
      }
    });

    this.state.productStockMap = new Map();

    this.state.stockRows = this.state.stocks.map((stock, index) => {
      const linkedProductId = stockToProduct.get(stock.id_stock);
      let product = linkedProductId ? productById.get(linkedProductId) : null;

      if (!product) {
        product = this.state.products[index] || null;
      }

      const productId = product?.id_produit ?? linkedProductId ?? null;
      if (productId != null && stock.id_stock != null) {
        this.state.productStockMap.set(productId, stock.id_stock);
      }

      const qty = Number(stock.quantite_disponible || 0);
      const price = Number(product?.prix_unitaire || 0);
      const seuil = Number(stock.seuil_minimal || 0);

      return {
        id_stock: stock.id_stock,
        id_produit: productId,
        nom: product?.nom_produit || `Produit #${productId ?? stock.id_stock}`,
        type: product?.type_produit || 'Non catégorisé',
        quantite: qty,
        seuil_minimal: seuil,
        prix_unitaire: price,
        valeur: qty * price,
        date_maj: stock.date_derniere_mise_a_jour
      };
    });

    this.state.movements = this.state.lots
      .slice()
      .sort((a, b) => new Date(b.date_creation) - new Date(a.date_creation))
      .map((lot) => ({
        date_mouvement: lot.date_creation || lot.date_fabrication,
        type_mouvement: 'ENTREE',
        produit_nom: productById.get(lot.id_produit)?.nom_produit || `Produit #${lot.id_produit}`,
        quantite_modifiee: lot.quantite_initiale,
        quantite_apres_mouvement: lot.quantite_restante,
        utilisateur_nom: lot.fournisseur || 'Système',
        numero_lot: lot.numero_lot
      }));

    this.state.harvests = [...this.state.movements];
  },

  hydrateAlerts() {
    const rowByProduct = new Map(
      this.state.stockRows
        .filter((r) => r.id_produit != null)
        .map((r) => [r.id_produit, r])
    );

    if (this.state.apiAlerts.length > 0) {
      this.state.alerts = this.state.apiAlerts
        .map((a) => {
          const row = rowByProduct.get(a.id_produit);
          const quantite = Number(row?.quantite ?? 0);
          const seuil = Number(a.seuil_declencheur || row?.seuil_minimal || 0);

          return {
            ...a,
            nom: row?.nom || `Produit #${a.id_produit}`,
            type: row?.type || 'Non catégorisé',
            quantite,
            seuil_minimal: seuil,
            manquant: Math.max(0, seuil - quantite)
          };
        })
        .sort((a, b) => new Date(b.date_alerte) - new Date(a.date_alerte));
      return;
    }

    this.state.alerts = this.state.stockRows
      .filter((r) => r.quantite < r.seuil_minimal)
      .map((r, idx) => ({
        id_alerte: null,
        id_produit: r.id_produit,
        message: `Stock bas détecté pour ${r.nom}`,
        statut: 'NON_TRAITEE',
        seuil_declencheur: r.seuil_minimal,
        date_alerte: r.date_maj,
        nom: r.nom,
        type: r.type,
        quantite: r.quantite,
        seuil_minimal: r.seuil_minimal,
        manquant: Math.max(0, r.seuil_minimal - r.quantite),
        _fallbackId: idx
      }));
  },

  updateStats() {
    // Total produits: fallback sur stockRows si produits indisponibles
    const totalProducts = this.state.products.length || this.state.stockRows.length;
    setElement('totalProducts', totalProducts);

    // Alertes basées backend si dispo, sinon calcul local
    setElement('lowStockAlert', this.state.alerts.length);

    const totalValue = this.state.stockRows.reduce((sum, r) => sum + (r.valeur || 0), 0);
    setElement('totalValue', formatCurrency(totalValue));

    const alertsBadge = document.getElementById('alertsBadge');
    if (alertsBadge) {
      if (this.state.alerts.length > 0) {
        alertsBadge.textContent = String(this.state.alerts.length);
        alertsBadge.style.display = 'inline-flex';
      } else {
        alertsBadge.style.display = 'none';
      }
    }

    const harvestsBadge = document.getElementById('harvestsBadge');
    if (harvestsBadge) {
      if (this.state.harvests.length > 0) {
        harvestsBadge.textContent = String(this.state.harvests.length);
        harvestsBadge.style.display = 'inline-flex';
      } else {
        harvestsBadge.style.display = 'none';
      }
    }
  },

  // ---------- Render ----------
  /**
   * Render products table
   */
  renderProducts() {
    const tbody = document.getElementById('productsList');
    if (!tbody) return;

    let rows = [...this.state.stockRows];

    if (this.state.currentFilter === 'lowstock') {
      rows = rows.filter((r) => r.quantite > 0 && r.quantite < r.seuil_minimal);
    } else if (this.state.currentFilter === 'outofstock') {
      rows = rows.filter((r) => r.quantite === 0);
    } else if (this.state.currentFilter === 'instock') {
      rows = rows.filter((r) => r.quantite >= r.seuil_minimal);
    }

    setElement('productsCount', rows.length);

    if (!rows.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-5">
            <p class="text-muted mb-0">Aucun produit trouvé avec ce filtre.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map((r) => {
      let statusLabel = 'En stock';
      let statusClass = 'badge-success';

      if (r.quantite === 0) {
        statusLabel = 'Rupture';
        statusClass = 'badge-danger';
      } else if (r.quantite < r.seuil_minimal) {
        statusLabel = 'Stock bas';
        statusClass = 'badge-warning';
      }

      return `
        <tr>
          <td>
            <div style="font-weight:600;">${r.nom}</div>
            <div style="font-size:.75rem;color:var(--text-muted);">${r.type || '-'}</div>
          </td>
          <td style="font-weight:600;">${r.quantite.toFixed(2)}</td>
          <td>${formatCurrency(r.prix_unitaire)}</td>
          <td style="font-weight:600;">${formatCurrency(r.valeur)}</td>
          <td><span class="badge ${statusClass}">${statusLabel}</span></td>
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

    if (!activities || !activities.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="text-center py-5">
            <p class="text-muted mb-0">Aucune activité récente.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = activities.map(a => `
      <tr>
        <td>${formatDate(a.date_mouvement)}</td>
        <td><span class="badge badge-success">Entrée</span></td>
        <td style="font-weight:600;">${a.produit_nom || '-'}</td>
        <td style="font-weight:600;">${Number(a.quantite_modifiee || 0).toFixed(2)}</td>
        <td style="color:var(--text-muted);">${a.utilisateur_nom || 'Système'}</td>
      </tr>
    `).join('');
  },

  /**
   * Render harvests timeline
   */
  renderHarvests() {
    const container = document.getElementById('harvestsList');
    if (!container) return;

    if (!this.state.harvests.length) {
      container.innerHTML = '<p class="text-muted text-center py-4 mb-0">Aucune récolte enregistrée.</p>';
      return;
    }

    container.innerHTML = this.state.harvests.slice(0, 20).map(h => `
      <div class="mb-3 p-3 border rounded">
        <div style="font-size:.8rem;color:var(--text-muted);">${formatDateTime(h.date_mouvement)}</div>
        <div style="font-weight:600;">${h.produit_nom || '-'}</div>
        <div style="font-size:.9rem;">Lot: <strong>${h.numero_lot || '-'}</strong></div>
        <div style="font-size:.9rem;">Quantité entrée: <strong>${Number(h.quantite_modifiee || 0).toFixed(2)}</strong></div>
      </div>
    `).join('');
  },

  /**
   * Render movements table
   */
  renderMovements() {
    const tbody = document.getElementById('movementsList');
    if (!tbody) return;

    let rows = [...this.state.movements];

    if (this.state.currentFilter === 'entree') {
      rows = rows.filter((m) => m.type_mouvement === 'ENTREE');
    } else if (this.state.currentFilter === 'sortie') {
      rows = rows.filter((m) => m.type_mouvement === 'SORTIE');
    }

    if (!rows.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-5">
            <p class="text-muted mb-0">Aucun mouvement disponible.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = rows.map(m => `
      <tr>
        <td>${formatDateTime(m.date_mouvement)}</td>
        <td><span class="badge badge-success">Entrée</span></td>
        <td style="font-weight:600;">${m.produit_nom || '-'}</td>
        <td style="font-weight:600;">${Number(m.quantite_modifiee || 0).toFixed(2)}</td>
        <td>${Number(m.quantite_apres_mouvement || 0).toFixed(2)}</td>
        <td style="color:var(--text-muted);">${m.utilisateur_nom || 'Système'}</td>
      </tr>
    `).join('');
  },

  /**
   * Render alerts table
   * @param {Array} alerts - Alert products
   */
  renderAlerts(alerts) {
    const tbody = document.getElementById('alertsList');
    if (!tbody) return;

    setElement('alertsCount', alerts.length);

    if (!alerts.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-5">
            <p class="text-muted mb-0">Aucune alerte stock.</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = alerts.map((r) => {
      const missing = Number(r.manquant ?? Math.max(0, (r.seuil_minimal || 0) - (r.quantite || 0)));

      let priority = 'Moyenne';
      let priorityClass = 'badge-info';
      if ((r.quantite || 0) === 0) {
        priority = 'Critique';
        priorityClass = 'badge-danger';
      } else if ((r.quantite || 0) < (r.seuil_minimal || 0) / 2) {
        priority = 'Élevée';
        priorityClass = 'badge-warning';
      }

      const statusClass = r.statut === 'TRAITEE' ? 'badge-success' : 'badge-warning';

      return `
        <tr>
          <td>
            <div style="font-weight:600;">${r.nom}</div>
            <div style="font-size:.75rem;color:var(--text-muted);">${r.type || '-'} • Produit #${r.id_produit ?? '-'}</div>
            <div style="font-size:.75rem;color:#6b7280;margin-top:4px;"><strong>Alerte #${r.id_alerte ?? '-'}</strong> • ${r.message || '-'}</div>
          </td>
          <td style="font-weight:600;">${Number(r.quantite || 0).toFixed(2)}</td>
          <td>
            <div>${Number(r.seuil_minimal || 0).toFixed(2)}</div>
            <div style="font-size:.75rem;color:var(--text-muted);">Déclencheur API: ${Number(r.seuil_declencheur || 0).toFixed(2)}</div>
          </td>
          <td style="font-weight:600;color:var(--danger);">${missing.toFixed(2)}</td>
          <td>
            <span class="badge ${priorityClass}" style="margin-right:6px;">${priority}</span>
            <span class="badge ${statusClass}">${r.statut || 'NON_TRAITEE'}</span>
            <div style="font-size:.75rem;color:var,--text-muted);margin-top:4px;">${formatDateTime(r.date_alerte)}</div>
          </td>
          <td>
            <div class="d-flex flex-column gap-1">
              <button class="btn btn-primary btn-sm" onclick="StockDashboard.quickHarvest(${r.id_produit ?? 0})">Approvisionner</button>
              ${r.id_alerte != null
                ? `<button class="btn btn-outline-secondary btn-sm" onclick="StockDashboard.deleteAlert(${r.id_alerte})">Supprimer alerte</button>`
                : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  async deleteAlert(idAlerte) {
    if (!idAlerte && idAlerte !== 0) return;

    try {
      await this.apiRequest(`/alertes-stock/${idAlerte}`, { method: 'DELETE' });
      showToast('Alerte supprimée.', 'success');
      await this.loadAllData();
      if (this.state.currentSection === 'alerts') this.renderAlerts(this.state.alerts);
    } catch (error) {
      console.error(error);
      showToast(error.message || 'Erreur lors de la suppression de l’alerte.', 'error');
    }
  },

  /**
   * Apply current filter to table
   */
  applyFilter() {
    if (this.state.currentSection === 'stocks') this.renderProducts();
    if (this.state.currentSection === 'movements') this.renderMovements();
  },

  /**
   * Load harvest options for dropdown
   */
  loadHarvestOptions() {
    const select = document.getElementById('harvestProduct');
    if (!select) return;

    select.innerHTML = '<option value="">Sélectionner un produit...</option>';
    this.state.products.forEach(p => {
      const option = document.createElement('option');
      option.value = String(p.id_produit);
      option.textContent = p.nom_produit;
      select.appendChild(option);
    });
  },

  generateLotNumber(productId) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const t = String(now.getTime()).slice(-6);
    return `LOT-${productId}-${y}${m}${d}-${t}`;
  },

  addDays(date, days) {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d.toISOString();
  },

  /**
   * Submit new harvest
   */
  async submitHarvest() {
    try {
      const productId = Number(document.getElementById('harvestProduct')?.value || 0);
      const quantity = Number(document.getElementById('harvestQuantity')?.value || 0);
      const dateStr = document.getElementById('harvestDate')?.value;
      const comment = document.getElementById('harvestComment')?.value?.trim() || null;

      if (!productId || quantity <= 0 || !dateStr) {
        showToast('Veuillez renseigner produit, quantité et date.', 'warning');
        return;
      }

      const idStock = this.state.productStockMap.get(productId);
      if (!idStock) {
        showToast('Aucun stock lié à ce produit. Créez/associez un stock d’abord.', 'error');
        return;
      }

      const fabrication = new Date(dateStr).toISOString();
      const expiration = this.addDays(fabrication, 90);

      const payload = {
        numero_lot: this.generateLotNumber(productId),
        date_fabrication: fabrication,
        date_expiration: expiration,
        quantite_initiale: Math.round(quantity),
        quantite_restante: Math.round(quantity),
        fournisseur: comment,
        id_produit: productId,
        id_stock: idStock
      };

      await this.apiRequest('/lots/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      showToast('Récolte enregistrée (lot créé).', 'success');

      const form = document.getElementById('harvestForm');
      if (form) form.reset();
      const harvestDate = document.getElementById('harvestDate');
      if (harvestDate) harvestDate.valueAsDate = new Date();

      await this.loadAllData();
      this.switchSection('harvests');
    } catch (error) {
      console.error(error);
      showToast(error.message || 'Erreur lors de l’enregistrement de la récolte.', 'error');
    }
  },

  /**
   * Quick harvest from alerts
   * @param {number} productId - Product ID
   * @param {string} productName - Product name
   */
  quickHarvest(productId) {
    this.switchSection('harvests');
    setTimeout(() => {
      const select = document.getElementById('harvestProduct');
      const qty = document.getElementById('harvestQuantity');
      if (select && productId) select.value = String(productId);
      qty?.focus();
    }, 120);
  },

  /**
   * Refresh stocks data
   */
  async refreshStocks() {
    await this.loadAllData();
    this.renderProducts();
    showToast('Stocks actualisés', 'success');
  },

  async loadMovements() {
    await this.loadLots();
    this.buildRelationsAndRows();
    this.renderMovements();
  },

  /**
   * Refresh alerts data
   */
  async refreshAlerts() {
    await this.loadAllData();
    this.renderAlerts(this.state.alerts);
    showToast('Alertes actualisées', 'success');
  },

  /**
   * Load and refresh overview section
   */
  async loadOverview() {
    await this.loadAllData();
    this.renderRecentActivity(this.state.movements.slice(0, 10));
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
