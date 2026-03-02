# ? LISTE DE TÂCHES STRUCTURÉE - MODERNISATION DASHBOARDS

## ?? OBJECTIF GLOBAL
Moderniser les 3 dashboards (Stock, Commercial, Admin) avec interfaces attrayantes, intuitives et code simplifié pour corriger tous les bugs d'affichage.

---

## ?? SPRINT 1 : DASHBOARD STOCK (2-3h)

### ?? COULEUR : Vert Émeraude (#059669)

### ? Tâche 1.1 : Backup Fichiers Actuels (5 min)
```bash
cp stock-dashboard.html stock-dashboard.html.backup
cp js/stock-dashboard.js js/stock-dashboard.js.backup
```

---

### ? Tâche 1.2 : Créer Nouveau HTML - Structure (30 min)

**Étapes** :
1. [ ] Supprimer ancien contenu de `stock-dashboard.html`
2. [ ] Créer Sidebar sombre (260px, vert sapin #064e3b)
   - Logo Mokpokpo + workspace badge
   - Search bar
   - 5 nav items (Dashboard, Stocks, Récoltes, Mouvements, Alertes)
   - User profile footer
3. [ ] Créer Top Navbar (64px, blanc)
   - Page title "Dashboard Stock"
   - Search box
   - Notifications bell
   - User menu
4. [ ] Créer Container principal (margin-left 260px, background #f8fafc)

**IDs importants à créer** :
- `sidebar` (aside)
- `topNavbar` (nav)
- `dashboardContainer` (main)

---

### ? Tâche 1.3 : Section "Vue d'ensemble" (45 min)

**Étapes** :
1. [ ] Créer div `id="overview-section"` (visible par défaut)
2. [ ] Ajouter 3 Stats Cards dans grid :
   
   **Card 1** - Total Produits
   - [ ] Icon : box (??)
   - [ ] ID value : `totalProducts`
   - [ ] Gradient : Vert clair
   - [ ] Trend : `+12.5%` (exemple)
   
   **Card 2** - Stock Bas
   - [ ] Icon : alert-triangle (??)
   - [ ] ID value : `lowStockAlert`
   - [ ] Gradient : Orange
   - [ ] Badge : "Urgent"
   
   **Card 3** - Valeur Stock
   - [ ] Icon : dollar-sign (??)
   - [ ] ID value : `totalValue`
   - [ ] Gradient : Bleu
   - [ ] Trend : `+8.2%`

3. [ ] Ajouter Table "Activité Récente"
   - [ ] ID tbody : `activityList`
   - [ ] Colonnes : Date, Type, Produit, Quantité, User
   - [ ] Loading skeleton par défaut

---

### ? Tâche 1.4 : Section "Stocks" (30 min)

1. [ ] Créer div `id="stocks-section"` (hidden par défaut)
2. [ ] Header section avec filtres
   - [ ] Buttons : Tous, En stock, Stock bas, Rupture
   - [ ] Search bar
3. [ ] Table Card
   - [ ] ID tbody : `productsList`
   - [ ] Colonnes : Checkbox, Produit (img + nom), Stock (progress bar), Prix, Statut, Actions
4. [ ] Buttons actions (Edit, Delete)
5. [ ] Button "Ajouter produit" (modal)

---

### ? Tâche 1.5 : Section "Récoltes" (30 min)

1. [ ] Créer div `id="harvests-section"` (hidden)
2. [ ] Formulaire Card
   - [ ] ID form : `harvestForm`
   - [ ] Select produit : `harvestProduct`
   - [ ] Input quantité : `harvestQuantity`
   - [ ] Input date : `harvestDate`
   - [ ] Button submit "Enregistrer récolte"
3. [ ] Timeline Card
   - [ ] ID container : `harvestsList`
   - [ ] Items verticale avec dates + produits

---

### ? Tâche 1.6 : Sections "Mouvements" & "Alertes" (30 min)

**Mouvements** :
1. [ ] Div `id="movements-section"`
2. [ ] List items avec icons ? (entrée verte) ? (sortie rouge)
3. [ ] ID container : `movementsList`
4. [ ] Filtres par date

**Alertes** :
1. [ ] Div `id="alerts-section"`
2. [ ] Cards produits critiques (badge rouge "Urgent")
3. [ ] ID container : `alertsList`
4. [ ] Button "Commander" par produit

---

### ? Tâche 1.7 : Réécrire JavaScript - stock-dashboard.js (60 min)

**Structure simplifiée** :

```javascript
// ===== CONFIGURATION =====
const CONFIG = {
  apiUrl: 'https://bd-mokpokokpo.onrender.com',
  refreshInterval: 30000
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  initDashboard();
});

function checkAuth() {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!token || user.role !== 'GEST_STOCK') {
    window.location.href = 'stock-login.html';
  }
}

async function initDashboard() {
  updateUserDisplay();
  setupNavigation();
  await loadOverview();
  startAutoRefresh();
}

// ===== NAVIGATION =====
function setupNavigation() {
  document.querySelectorAll('[data-section]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = link.getAttribute('data-section');
      showSection(section);
    });
  });
}

function showSection(sectionName) {
  // Hide all
  document.querySelectorAll('.dashboard-section').forEach(s => {
    s.classList.add('d-none');
  });
  
  // Show target
  const target = document.getElementById(`${sectionName}-section`);
  if (target) {
    target.classList.remove('d-none');
    loadSectionData(sectionName);
  }
  
  // Update nav active
  document.querySelectorAll('[data-section]').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-section') === sectionName);
  });
}

// ===== LOAD DATA =====
async function loadOverview() {
  showLoading('overview-section');
  
  try {
    const products = await fetchAPI('/produits');
    updateStatsCards(products);
    loadRecentActivity();
  } catch (error) {
    showToast('Erreur chargement données', 'error');
  } finally {
    hideLoading('overview-section');
  }
}

function updateStatsCards(products) {
  // Total Products
  const total = products.length;
  setElement('totalProducts', total);
  
  // Low Stock
  const lowStock = products.filter(p => p.quantite_stock < 10).length;
  setElement('lowStockAlert', lowStock);
  
  // Total Value
  const totalValue = products.reduce((sum, p) => 
    sum + (p.prix_unitaire * p.quantite_stock), 0
  );
  setElement('totalValue', formatCurrency(totalValue));
}

async function loadSectionData(section) {
  switch(section) {
    case 'stocks': await loadProductsList(); break;
    case 'harvests': await loadHarvestsList(); break;
    case 'movements': await loadMovementsList(); break;
    case 'alerts': await loadAlertsList(); break;
  }
}

// ===== API =====
async function fetchAPI(endpoint) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${CONFIG.apiUrl}${endpoint}`, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  if (!response.ok) throw new Error('API Error');
  return response.json();
}

// ===== HELPERS =====
function setElement(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function formatCurrency(value) {
  return new Intl.NumberFormat('fr-FR').format(value) + ' CFA';
}

function showLoading(containerId) {
  const container = document.getElementById(containerId);
  if (container) {
    container.innerHTML = '<div class="loading-spinner">Chargement...</div>';
  }
}

function hideLoading(containerId) {
  // Remove spinner
}

function showToast(message, type = 'info') {
  // Create and show toast notification
}

function logout() {
  localStorage.clear();
  window.location.href = 'stock-login.html';
}
```

**Tâches détaillées** :
1. [ ] Créer structure de base (config, init)
2. [ ] Implémenter `checkAuth()`
3. [ ] Implémenter `setupNavigation()`
4. [ ] Implémenter `loadOverview()` avec appel API
5. [ ] Implémenter `updateStatsCards()` - FIX BUGS AFFICHAGE ICI
6. [ ] Implémenter `loadProductsList()`
7. [ ] Implémenter `loadHarvestsList()`
8. [ ] Implémenter `loadMovementsList()`
9. [ ] Implémenter `loadAlertsList()`
10. [ ] Ajouter fonctions helpers (formatCurrency, showToast, etc.)
11. [ ] Tester tous les IDs (totalProducts, lowStockAlert, totalValue)

---

### ? Tâche 1.8 : Tests & Debug (30 min)

1. [ ] Ouvrir `stock-dashboard.html` dans navigateur
2. [ ] Vérifier connexion API
3. [ ] **CRITIQUE** : Vérifier que les 3 chiffres s'affichent
   - [ ] Total Produits (doit afficher nombre)
   - [ ] Stock Bas (doit afficher nombre)
   - [ ] Valeur Totale (doit afficher montant)
4. [ ] Tester navigation entre sections
5. [ ] Tester formulaire récolte
6. [ ] Vérifier responsive mobile
7. [ ] Ouvrir console : 0 erreur rouge
8. [ ] Performance : chargement < 2s

---

## ?? SPRINT 2 : DASHBOARD COMMERCIAL (2-3h)

### ?? COULEUR : Cyan (#0891b2)

### ? Tâche 2.1 : Backup (5 min)
```bash
cp commercial-dashboard.html commercial-dashboard.html.backup
cp js/commercial-dashboard.js js/commercial-dashboard.js.backup
```

---

### ? Tâche 2.2 : Nouveau HTML - Structure (30 min)

1. [ ] Supprimer ancien contenu
2. [ ] Corriger charset dupliqué (ligne 6)
3. [ ] Sidebar ardoise noire (#0f172a)
   - 5 nav items (Dashboard, Commandes, Nouvelle Vente, Clients, Rapports)
4. [ ] Top Navbar blanc
5. [ ] Container principal

---

### ? Tâche 2.3 : Section "Vue d'ensemble" (60 min)

1. [ ] 4 Stats Cards :
   - [ ] CA Aujourd'hui (`dailySales`)
   - [ ] Commandes En Cours (`pendingOrders`)
   - [ ] Commandes Livrées (`deliveredOrders`)
   - [ ] CA Mensuel (`monthlyRevenue`)

2. [ ] Graphique ligne ventes 7 jours
   - [ ] Canvas `id="salesChart"`
   - [ ] Utiliser Chart.js (inclure CDN)

3. [ ] Table "Commandes récentes"
   - [ ] ID tbody : `recentOrdersList`

---

### ? Tâche 2.4 : Section "Commandes" (45 min)

1. [ ] Filtres tabs (Toutes, En attente, Validées, Livrées, Annulées)
2. [ ] Tableau avec checkbox multi-select
   - [ ] ID tbody : `ordersList`
   - [ ] Colonnes : #, Client, Produits, Total, Statut, Date, Actions
3. [ ] Actions bulk toolbar (sélection multiple)
   - [ ] Valider, Annuler, Export
4. [ ] Modal détail commande
   - [ ] ID modal : `orderDetailModal`
   - [ ] Affichage produits commandés
   - [ ] Total, client, statut

---

### ? Tâche 2.5 : Section "Nouvelle Vente" (30 min)

1. [ ] Form Card
   - [ ] ID form : `newSaleForm`
   - [ ] Select client (autocomplete)
   - [ ] Multi-select produits
   - [ ] Input quantités
   - [ ] Calcul total automatique (`totalAmount`)
   - [ ] Button submit

---

### ? Tâche 2.6 : Sections "Clients" & "Rapports" (30 min)

**Clients** :
1. [ ] Table clients
   - [ ] ID : `clientsList`
   - [ ] Colonnes : Avatar, Nom, Email, Total achats, Dernière cmd

**Rapports** :
1. [ ] Stats par période (filtres dates)
2. [ ] Top 5 produits vendus
3. [ ] Button export CSV

---

### ? Tâche 2.7 : JavaScript `commercial-dashboard.js` (60 min)

**Structure** :
```javascript
const CommercialDashboard = {
  async init() {
    this.checkAuth();
    this.setupNavigation();
    await this.loadOverview();
    this.setupForms();
  },
  
  async loadOverview() {
    const [orders, sales] = await Promise.all([
      this.fetchAPI('/commandes'),
      this.fetchAPI('/ventes')
    ]);
    
    this.updateStatsCards(orders, sales);
    this.renderSalesChart(sales);
  },
  
  updateStatsCards(orders, sales) {
    // CA Aujourd'hui
    const today = new Date().toISOString().split('T')[0];
    const todaySales = sales.filter(s => s.date.startsWith(today));
    const dailyTotal = todaySales.reduce((sum, s) => sum + s.montant_total, 0);
    setElement('dailySales', formatCurrency(dailyTotal));
    
    // Commandes en cours
    const pending = orders.filter(o => o.statut === 'EN_ATTENTE').length;
    setElement('pendingOrders', pending);
    
    // Commandes livrées
    const delivered = orders.filter(o => o.statut === 'LIVREE').length;
    setElement('deliveredOrders', delivered);
    
    // CA Mensuel
    const month = new Date().getMonth();
    const monthlySales = sales.filter(s => new Date(s.date).getMonth() === month);
    const monthlyTotal = monthlySales.reduce((sum, s) => sum + s.montant_total, 0);
    setElement('monthlyRevenue', formatCurrency(monthlyTotal));
  }
};
```

**Tâches** :
1. [ ] Implémenter structure base
2. [ ] Fonction `updateStatsCards()` - **FIX BUGS AFFICHAGE**
3. [ ] Fonction `renderSalesChart()` avec Chart.js
4. [ ] Fonction `loadOrders()` avec filtres
5. [ ] Fonction `createSale()` pour formulaire
6. [ ] Fonction `updateOrderStatus()`
7. [ ] Ajouter helpers (formatCurrency, showToast)

---

### ? Tâche 2.8 : Tests (30 min)

1. [ ] Vérifier 4 chiffres s'affichent (dailySales, pendingOrders, etc.)
2. [ ] Graphique ventes fonctionne
3. [ ] Tableau commandes chargé
4. [ ] Formulaire nouvelle vente valide
5. [ ] Actions commandes (valider, annuler)
6. [ ] Modal détail fonctionne

---

## ?? SPRINT 3 : DASHBOARD ADMIN (3-4h)

### ?? COULEUR : Indigo (#6366f1)

### ? Tâche 3.1 : Backup (5 min)
```bash
cp admin.html admin.html.backup
cp js/admin-dashboard.js js/admin-dashboard.js.backup
```

---

### ? Tâche 3.2 : Nouveau HTML - Structure (45 min)

1. [ ] Supprimer ancien contenu
2. [ ] Sidebar indigo (#1e293b)
   - 7 nav items (Dashboard, Users, Produits, Commandes, Stocks, Analytics)
3. [ ] Top Navbar
4. [ ] Container principal

---

### ? Tâche 3.3 : Section "Vue d'ensemble" (60 min)

1. [ ] Grid 3x2 - 6 Stats Cards :
   - [ ] Total Users (`totalUsers`)
   - [ ] Users Actifs (`activeUsers`)
   - [ ] Total Produits (`totalProducts`)
   - [ ] Total Commandes (`totalOrders`)
   - [ ] Total Ventes (`totalSales`)
   - [ ] CA Global (`totalRevenue`)

2. [ ] Section "Activité Récente"
   - [ ] Timeline dernières actions
   - [ ] ID : `activityFeed`

3. [ ] Section "Alertes Système"
   - [ ] Badges warning/danger
   - [ ] ID : `systemAlerts`

---

### ? Tâche 3.4 : Section "Utilisateurs" (60 min)

1. [ ] Table utilisateurs
   - [ ] ID tbody : `usersList`
   - [ ] Colonnes : Avatar, Nom, Email, Rôle, Statut, Actions
   - [ ] Filtres par rôle (Admin, Stock, Commercial, Client)

2. [ ] Modal "Ajouter Utilisateur"
   - [ ] ID modal : `addUserModal`
   - [ ] Form complet (nom, email, rôle, mdp)
   - [ ] Validation

3. [ ] Modal "Éditer Utilisateur"
   - [ ] ID modal : `editUserModal`

4. [ ] Actions :
   - [ ] Edit button ? Open modal
   - [ ] Delete button ? Confirmation
   - [ ] Toggle actif/inactif (switch)

---

### ? Tâche 3.5 : Section "Produits" (45 min)

1. [ ] Toggle view (Grid / List)
2. [ ] Grid view : Cards produits avec images
3. [ ] List view : Tableau classique
   - [ ] ID : `productsList`
4. [ ] CRUD complet (Add, Edit, Delete)
5. [ ] Modals CRUD produits

---

### ? Tâche 3.6 : Sections "Commandes" & "Stocks" (45 min)

**Commandes** :
1. [ ] Tableau toutes commandes
   - [ ] ID : `allOrdersList`
   - [ ] Supervision globale
   - [ ] Filtres avancés

**Stocks** :
1. [ ] Vue globale tous produits
   - [ ] ID : `globalStocksList`
   - [ ] Indicateurs visuels stock

---

### ? Tâche 3.7 : Section "Analytics" (30 min)

1. [ ] Graphiques Chart.js
   - [ ] Ventes par mois (line chart)
   - [ ] Produits par catégorie (doughnut)
2. [ ] Prédictions tendances

---

### ? Tâche 3.8 : JavaScript `admin-dashboard.js` (90 min)

**Structure** :
```javascript
const AdminDashboard = {
  async init() {
    this.checkAuth();
    this.setupNavigation();
    await this.loadOverview();
    this.setupModals();
  },
  
  async loadOverview() {
    const [users, products, orders, sales] = await Promise.all([
      this.fetchAPI('/utilisateurs'),
      this.fetchAPI('/produits'),
      this.fetchAPI('/commandes'),
      this.fetchAPI('/ventes')
    ]);
    
    this.updateStatsCards(users, products, orders, sales);
  },
  
  updateStatsCards(users, products, orders, sales) {
    setElement('totalUsers', users.length);
    setElement('activeUsers', users.filter(u => u.actif).length);
    setElement('totalProducts', products.length);
    setElement('totalOrders', orders.length);
    setElement('totalSales', sales.length);
    
    const totalRevenue = sales.reduce((sum, s) => sum + s.montant_total, 0);
    setElement('totalRevenue', formatCurrency(totalRevenue));
  },
  
  // CRUD Users
  async loadUsers() { /* ... */ },
  async createUser(data) { /* ... */ },
  async updateUser(id, data) { /* ... */ },
  async deleteUser(id) { /* ... */ },
  
  // CRUD Products
  async loadProducts() { /* ... */ },
  // ...
};
```

**Tâches** :
1. [ ] Structure base
2. [ ] Fonction `updateStatsCards()` - **FIX 6 CHIFFRES**
3. [ ] CRUD Utilisateurs complet
4. [ ] CRUD Produits complet
5. [ ] Load commandes, stocks
6. [ ] Analytics avec Chart.js
7. [ ] Helpers et validation

---

### ? Tâche 3.9 : Tests Admin Dashboard (45 min)

1. [ ] **CRITIQUE** : Vérifier 6 stats s'affichent
2. [ ] CRUD utilisateurs fonctionne
3. [ ] CRUD produits fonctionne
4. [ ] Toutes sections chargent
5. [ ] Modals fonctionnent
6. [ ] Responsive
7. [ ] 0 erreur console

---

## ?? SPRINT 4 : COMPOSANTS CSS RÉUTILISABLES (2h)

### ? Tâche 4.1 : Créer `components.css` (60 min)

**Composants à créer** :
1. [ ] `.stat-card` + variantes
2. [ ] `.table-card` + `.modern-table`
3. [ ] `.badge` + variantes (success, warning, danger, info)
4. [ ] Buttons (`.btn-primary`, `.btn-secondary`, `.btn-icon`)
5. [ ] `.skeleton` + variantes
6. [ ] `.toast` + animations
7. [ ] `.modal-overlay` + `.modal-content`
8. [ ] `.sidebar` + `.nav-item`

---

### ? Tâche 4.2 : Créer `utils.js` (60 min)

**Fonctions utilitaires** :
1. [ ] `formatCurrency(value)` - Format 1000 ? 1,000 CFA
2. [ ] `formatDate(date)` - Format ISO ? FR
3. [ ] `showToast(message, type)` - Notifications
4. [ ] `showLoading(target)` - Spinner
5. [ ] `hideLoading(target)` - Remove spinner
6. [ ] `validateEmail(email)` - Validation
7. [ ] `validateForm(formId)` - Validation form
8. [ ] `debounce(func, delay)` - Optimisation search
9. [ ] `formatNumber(value)` - Format nombres
10. [ ] `calculatePercentage(value, total)` - Calculs

---

## ?? PHASE FINALE : TESTS & OPTIMISATION (1h)

### ? Tâche 5.1 : Tests Cross-Dashboard (30 min)

1. [ ] Vérifier cohérence design entre 3 dashboards
2. [ ] Vérifier couleurs respectées (vert, cyan, indigo)
3. [ ] Tester responsive sur 3 tailles (desktop, tablet, mobile)
4. [ ] Vérifier performance (< 2s chargement)
5. [ ] Vérifier accessibilité (aria-labels)

---

### ? Tâche 5.2 : Nettoyage Code (20 min)

1. [ ] Supprimer fichiers .backup
2. [ ] Supprimer CSS inutilisé
3. [ ] Supprimer fichiers .md inutiles
4. [ ] Valider HTML (W3C validator)
5. [ ] Optimiser CSS (réduire duplication)

---

### ? Tâche 5.3 : Documentation Finale (10 min)

1. [ ] Commenter code important
2. [ ] README.md avec instructions
3. [ ] Liste IDs HTML importants
4. [ ] Guide utilisation dashboards

---

## ?? RÉCAPITULATIF TÂCHES

### Par Dashboard

| Dashboard | HTML | JavaScript | Tests | Total |
|-----------|------|------------|-------|-------|
| ?? Stock | 2h30 | 1h | 30min | **4h** |
| ?? Commercial | 2h30 | 1h | 30min | **4h** |
| ?? Admin | 3h | 1h30 | 45min | **5h15** |
| ?? Composants | - | 2h | - | **2h** |
| ?? Tests finaux | - | - | 1h | **1h** |

**TOTAL : ~16h de travail**

---

## ?? PRIORITÉS

### ?? Critique (P0)
1. [ ] Fix bugs affichage chiffres (IDs HTML/JS)
2. [ ] Connexion API fonctionnelle
3. [ ] Navigation entre sections

### ? Important (P1)
4. [ ] Design moderne et cohérent
5. [ ] Loading states
6. [ ] Messages erreur

### ?? Nice-to-have (P2)
7. [ ] Animations fluides
8. [ ] Graphiques Chart.js
9. [ ] Export CSV

---

## ?? COMMENCER MAINTENANT

### Option A : ?? STOCK DASHBOARD (Recommandé)
**Pourquoi** : Le plus simple, permet de valider l'approche, résultats rapides
**Durée** : 4h
**Complexité** : ?? Facile

### Option B : ?? COMMERCIAL DASHBOARD
**Pourquoi** : Complexité moyenne, fonctionnalités riches
**Durée** : 4h
**Complexité** : ??? Moyen

### Option C : ?? ADMIN DASHBOARD
**Pourquoi** : Le plus complexe, bénéficie de l'expérience acquise
**Durée** : 5h15
**Complexité** : ???? Difficile

---

## ? PRÊT À DÉMARRER !

**Dis-moi par lequel commencer et je lance l'implémentation immédiatement ! ??**
