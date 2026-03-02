# ?? DESIGN SYSTEM - MOKPOKPO DASHBOARDS

## ?? RÉSUMÉ EXÉCUTIF

**Style adopté** : Sidebar sombre professionnelle + Contenu clair minimaliste
**Inspiration** : Mix Mate (e-commerce) + Shiptrack (logistics)
**Couleurs** : Palette sobres vert/cyan/indigo (thème nature/agriculture)

---

## ?? PALETTE DE COULEURS FINALES

### ? Couleurs Principales (Sobres)

| Dashboard | Accent | Sidebar | Description |
|-----------|--------|---------|-------------|
| ?? **Stock** | `#059669` Vert émeraude | `#064e3b` Vert sapin | Nature, agriculture |
| ?? **Commercial** | `#0891b2` Cyan pro | `#0f172a` Ardoise noir | Business, ventes |
| ?? **Admin** | `#6366f1` Indigo | `#1e293b` Ardoise moyen | Autorité, supervision |

### Couleurs Neutres (Communes)
```
Backgrounds : #ffffff (blanc), #f8fafc (gris clair)
Texte       : #0f172a (noir), #64748b (gris)
Bordures    : #e2e8f0 (gris clair)
```

### Couleurs Fonctionnelles
```
Succès    : #10b981 (vert)
Warning   : #f59e0b (ambre)
Danger    : #ef4444 (rouge corail)
Info      : #3b82f6 (bleu)
```

---

## ??? LAYOUT STRUCTURE

```
?????????????????????????????????????????????????????????????
?              ? NAVBAR TOP (Blanc, 64px)                   ?
?   SIDEBAR    ? Dashboard  ?? Search  ??3  ?? User ?      ?
?   (260px)    ??????????????????????????????????????????????
?   Sombre     ?                                            ?
?              ? HEADER STATS                               ?
? ???????????? ? ???????????????????????????????          ?
? ? ?? Logo  ? ? ? Card 1  ? Card 2  ? Card 3  ?          ?
? ? Mokpokpo ? ? ? 1,247   ?   24    ?  2.5M   ?          ?
? ???????????? ? ???????????????????????????????          ?
?              ?                                            ?
? ?? Search    ? GRAPHIQUE / CHART                          ?
?              ? ??????????????????????????????           ?
? ? Dashboard  ?                                            ?
? ?? Section1  ? TABLEAU DONNÉES                            ?
? ?? Section2  ? ????????????????????????????????????????? ?
? ?? Section3  ? ? ? Col1  Col2  Col3  Status  Actions  ? ?
? ?? Section4  ? ? ? Data  Data  Data  [OK]    ? ? ?   ? ?
?              ? ????????????????????????????????????????? ?
? ?????????    ?                                            ?
? ?? User      ?                                            ?
? ?? Logout    ?                                            ?
?????????????????????????????????????????????????????????????
```

---

## ?? COMPOSANTS VISUELS

### 1?? STAT CARD

**Visuel** :
```
???????????????????????????????
? ??????            ? +12.5% ?
? ? ?? ?                      ?
? ??????                      ?
?                             ?
?      1,247                  ?
?  Total Produits             ?
?  vs mois dernier            ?
???????????????????????????????
```

**Specs** :
- Taille : Flexible (min 250px)
- Padding : 1.5rem
- Border-radius : 16px
- Icon size : 48px avec gradient background
- Value : 2.25rem bold
- Label : 0.875rem medium
- Hover : translateY(-4px) + shadow

---

### 2?? TABLEAU MODERNE

**Visuel** :
```
??????????????????????????????????????????????????
? Liste Produits        ?? ?? Filtres  ?? Export ?
??????????????????????????????????????????????????
? [Tous] [En stock] [Stock bas]                  ?
??????????????????????????????????????????????????
? ? Produit     Stock      Prix    Statut  ?    ?
?????????????????????????????????????????????????
? ? ?? Tomates   ???? 245  2.5K    [OK]    ?    ?
? ? ?? Oignons   ????  12  1.8K    [BAS]   ?    ?
? ? ?? Carottes  ???? 890  2.0K    [OK]    ?    ?
??????????????????????????????????????????????????
```

**Specs** :
- Header : Background #f8fafc
- Row hover : #f8fafc
- Checkbox : Modern style
- Progress bars : Mini inline (stock level)
- Actions : Icon buttons (edit, delete, more)

---

### 3?? SIDEBAR NAVIGATION

**Visuel** :
```
???????????????????
? ???             ?
? ???? MOKPOKPO   ?
? ???             ?
?                 ?
? ?? Search ?K    ?
?                 ?
? ? Dashboard  ?  ?  ? Active (vert clair)
? ?? Stocks       ?
? ?? Récoltes  3  ?  ? Badge count
? ?? Mouvements   ?
? ?? Alertes   12 ?
?                 ?
? ??????????????? ?
?                 ?
? ?? John Doe     ?
?    Manager      ?
? ??              ?
???????????????????
```

**Specs** :
- Width : 260px fixed
- Background : Gradient sombre
- Nav item : 0.75rem padding, rounded 10px
- Active : Background rgba accent + colored text
- Hover : rgba(255,255,255,0.05)
- Badge : Colored pill right-aligned

---

### 4?? BADGES STATUS

**Types** :
```
[?  En stock]     ? Vert
[?  Stock bas]    ? Orange
[?  Rupture]      ? Rouge
[?  Validé]       ? Bleu
```

**CSS** :
- Pill shape (border-radius: 9999px)
- Dot indicator (6px circle)
- Font-size : 0.75rem bold
- Padding : 0.375rem 0.75rem

---

### 5?? BUTTONS

**Types** :
```css
/* Primary */
.btn-primary {
  background: linear-gradient(135deg, #059669, #10b981);
  color: white;
  box-shadow: 0 2px 8px rgba(5, 150, 105, 0.2);
}

/* Secondary */
.btn-secondary {
  background: white;
  border: 1px solid #e2e8f0;
  color: #64748b;
}

/* Icon Button */
.btn-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

/* Danger */
.btn-danger {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fecaca;
}
```

---

## ?? SPACING & SIZING

### Échelle de Spacing
```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.5rem;    /* 24px */
--space-6: 2rem;      /* 32px */
--space-8: 3rem;      /* 48px */
```

### Border Radius
```css
--radius-sm: 8px;     /* Buttons */
--radius-md: 12px;    /* Icons, badges */
--radius-lg: 16px;    /* Cards */
--radius-xl: 20px;    /* Modals */
--radius-full: 9999px; /* Pills, avatars */
```

### Shadows
```css
--shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
--shadow-md: 0 4px 12px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.12);
--shadow-xl: 0 12px 32px rgba(0, 0, 0, 0.15);
```

---

## ?? TYPOGRAPHIE

### Font Stack
```css
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 
             'Helvetica Neue', Arial, sans-serif;
```

### Échelle de Tailles
```css
--text-xs: 0.75rem;    /* 12px - Labels, meta */
--text-sm: 0.875rem;   /* 14px - Body, table */
--text-base: 1rem;     /* 16px - Default */
--text-lg: 1.125rem;   /* 18px - Subtitles */
--text-xl: 1.25rem;    /* 20px - Section titles */
--text-2xl: 1.5rem;    /* 24px - Page titles */
--text-3xl: 2.25rem;   /* 36px - Stat values */
```

### Font Weights
```css
--weight-normal: 400;
--weight-medium: 500;
--weight-semibold: 600;
--weight-bold: 700;
--weight-extrabold: 800;
```

---

## ?? SPÉCIFICATIONS PAR DASHBOARD

### ?? STOCK DASHBOARD

**Couleurs** :
- Primary : `#059669` (Vert émeraude)
- Sidebar : `#064e3b` (Vert sapin foncé)
- Hover : `#10b981` (Vert clair)

**Header Stats (3 cards)** :
1. Total Produits - Icon: ?? box
2. Stock Bas - Icon: ?? alert-triangle
3. Valeur Totale - Icon: ?? dollar-sign

**Sections** :
- Dashboard (overview)
- Stocks (tableau produits)
- Récoltes (form + timeline)
- Mouvements (entrées/sorties)
- Alertes (produits critiques)

**Features uniques** :
- Progress bars stock inline
- Timeline récoltes verticale
- Icons ?? pour mouvements

---

### ?? COMMERCIAL DASHBOARD

**Couleurs** :
- Primary : `#0891b2` (Cyan professionnel)
- Sidebar : `#0f172a` (Ardoise noir)
- Hover : `#06b6d4` (Cyan clair)

**Header Stats (4 cards + chart)** :
1. CA Aujourd'hui - Icon: ?? dollar-sign
2. Commandes En Cours - Icon: ?? clipboard
3. Commandes Livrées - Icon: ? check-circle
4. CA Mensuel - Icon: ?? trending-up
+ Graphique ligne (ventes 7j)

**Sections** :
- Dashboard (overview + chart)
- Commandes (tableau + modal détails)
- Nouvelle Vente (form wizard)
- Clients (liste + historique)
- Rapports (analytics + export)

**Features uniques** :
- Modal détail commande (popup overlay)
- Multi-select checkbox avec actions bulk
- Graphique ventes intégré
- Calculateur total en temps réel

---

### ?? ADMIN DASHBOARD

**Couleurs** :
- Primary : `#6366f1` (Indigo)
- Sidebar : `#1e293b` (Ardoise moyen)
- Hover : `#818cf8` (Indigo clair)

**Header Stats (6 cards grid)** :
1. Total Utilisateurs - Icon: ?? users
2. Utilisateurs Actifs - Icon: ? user-check
3. Total Produits - Icon: ?? package
4. Total Commandes - Icon: ?? shopping-cart
5. Total Ventes - Icon: ?? dollar-sign
6. CA Global - Icon: ?? trending-up

**Sections** :
- Dashboard (overview global)
- Utilisateurs (CRUD complet)
- Produits (gestion catalogue)
- Commandes (supervision)
- Stocks (vue globale)
- Analytics (prédictions)

**Features uniques** :
- Grid 3x2 stats (plus dense)
- CRUD utilisateurs avec modals
- Toggle vue (grid/list) produits
- Tableau multi-level (expand rows)

---

## ?? COMPOSANTS RÉUTILISABLES (7)

### 1. Stat Card
```html
<div class="stat-card">
  <div class="stat-header">
    <div class="stat-icon bg-success-gradient">
      <svg>...</svg>
    </div>
    <span class="stat-trend positive">+12%</span>
  </div>
  <div class="stat-value">1,247</div>
  <div class="stat-label">Total Produits</div>
</div>
```

### 2. Table Card
```html
<div class="table-card">
  <div class="table-header">
    <h3>Titre</h3>
    <div class="actions">
      <button class="btn-filter">Filtres</button>
      <button class="btn-export">Export</button>
    </div>
  </div>
  <table class="modern-table">...</table>
</div>
```

### 3. Badge
```html
<span class="badge badge-success">En stock</span>
<span class="badge badge-warning">Stock bas</span>
<span class="badge badge-danger">Rupture</span>
```

### 4. Button Group
```html
<div class="btn-group">
  <button class="btn-icon"><svg>edit</svg></button>
  <button class="btn-icon"><svg>trash</svg></button>
  <button class="btn-icon"><svg>more</svg></button>
</div>
```

### 5. Loading Skeleton
```html
<div class="skeleton skeleton-card"></div>
<div class="skeleton skeleton-line"></div>
<div class="skeleton skeleton-line short"></div>
```

### 6. Toast Notification
```html
<div class="toast toast-success">
  <svg class="toast-icon">check-circle</svg>
  <div class="toast-content">
    <div class="toast-title">Succès</div>
    <div class="toast-message">Produit ajouté</div>
  </div>
  <button class="toast-close">×</button>
</div>
```

### 7. Modal
```html
<div class="modal-overlay">
  <div class="modal-content">
    <div class="modal-header">
      <h3>Titre</h3>
      <button class="btn-close">×</button>
    </div>
    <div class="modal-body">
      <!-- Contenu -->
    </div>
    <div class="modal-footer">
      <button class="btn-secondary">Annuler</button>
      <button class="btn-primary">Confirmer</button>
    </div>
  </div>
</div>
```

---

## ?? RESPONSIVE DESIGN

### Breakpoints
```css
/* Desktop (défaut) */
@media (min-width: 1024px) {
  .sidebar { width: 260px; display: flex; }
  .dashboard-container { margin-left: 260px; }
  .stats-grid { grid-template-columns: repeat(3, 1fr); }
}

/* Tablet */
@media (max-width: 1023px) and (min-width: 768px) {
  .sidebar { width: 80px; } /* Icon only */
  .sidebar .nav-label { display: none; }
  .dashboard-container { margin-left: 80px; }
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}

/* Mobile */
@media (max-width: 767px) {
  .sidebar { 
    position: fixed;
    transform: translateX(-100%);
    transition: transform 0.3s;
    z-index: 1000;
  }
  .sidebar.mobile-open { transform: translateX(0); }
  .dashboard-container { margin-left: 0; padding: 1rem; }
  .stats-grid { grid-template-columns: 1fr; }
  .table-responsive { overflow-x: auto; }
}
```

---

## ?? ANIMATIONS

### Transitions Standards
```css
/* Hover effects */
transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

/* Quick interactions */
transition: all 0.15s ease;

/* Smooth transforms */
transition: transform 0.3s ease, box-shadow 0.3s ease;
```

### Keyframes
```css
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Slide In Right (Toast) */
@keyframes slideInRight {
  from { transform: translateX(400px); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
}

/* Skeleton Pulse */
@keyframes skeleton-pulse {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Spin (Loading) */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
```

---

## ?? EXEMPLES CONCRETS

### STOCK DASHBOARD - Vue d'ensemble

```html
<div class="dashboard-section" id="overview-section">
  <div class="section-header mb-4">
    <h2 class="section-title">Vue d'ensemble</h2>
    <p class="section-subtitle">Statistiques en temps réel</p>
  </div>
  
  <!-- Stats Grid -->
  <div class="stats-grid">
    <!-- Card 1 -->
    <div class="stat-card">
      <div class="stat-header">
        <div class="stat-icon" style="background: linear-gradient(135deg, #d1fae5, #a7f3d0);">
          <svg class="text-success" width="24" height="24">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
          </svg>
        </div>
        <span class="stat-trend positive">
          <svg width="12" height="12">
            <polyline points="6 15 12 9 18 15"/>
          </svg>
          +12.5%
        </span>
      </div>
      <div class="stat-value" id="totalProducts">--</div>
      <div class="stat-label">Total Produits</div>
      <div class="stat-meta text-muted">vs mois dernier</div>
    </div>
    
    <!-- Card 2 -->
    <div class="stat-card">
      <div class="stat-header">
        <div class="stat-icon" style="background: linear-gradient(135deg, #fed7aa, #fdba74);">
          <svg class="text-warning" width="24" height="24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
          </svg>
        </div>
        <span class="badge badge-warning">Urgent</span>
      </div>
      <div class="stat-value" id="lowStockAlert">--</div>
      <div class="stat-label">Stock Bas</div>
      <div class="stat-meta text-muted">Seuil < 10 unités</div>
    </div>
    
    <!-- Card 3 -->
    <div class="stat-card">
      <div class="stat-header">
        <div class="stat-icon" style="background: linear-gradient(135deg, #dbeafe, #93c5fd);">
          <svg class="text-info" width="24" height="24">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        </div>
        <span class="stat-trend positive">
          <svg width="12" height="12">
            <polyline points="6 15 12 9 18 15"/>
          </svg>
          +8.2%
        </span>
      </div>
      <div class="stat-value" id="totalValue">--</div>
      <div class="stat-label">Valeur Stock</div>
      <div class="stat-meta text-muted">en CFA</div>
    </div>
  </div>
  
  <!-- Recent Activity -->
  <div class="table-card">
    <div class="table-card-header">
      <div>
        <h3 class="table-title">Activité Récente</h3>
        <p class="table-subtitle">Derniers mouvements de stock</p>
      </div>
      <div class="table-actions">
        <button class="btn-secondary">
          <svg width="16" height="16">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
          Filtres
        </button>
        <button class="btn-primary">
          <svg width="16" height="16">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Export
        </button>
      </div>
    </div>
    
    <div class="table-responsive">
      <table class="modern-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Type</th>
            <th>Produit</th>
            <th>Quantité</th>
            <th>Utilisateur</th>
          </tr>
        </thead>
        <tbody id="activityList">
          <!-- Populated by JS -->
          <tr>
            <td class="text-muted">19 Jan 2024</td>
            <td>
              <span class="badge badge-success">
                <svg width="12" height="12">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
                Entrée
              </span>
            </td>
            <td>
              <div class="d-flex align-items-center gap-2">
                <div class="product-thumb">??</div>
                <span class="fw-semibold">Tomates</span>
              </div>
            </td>
            <td class="fw-semibold">+150 kg</td>
            <td class="text-muted">Jean Doe</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</div>
```

---

## ?? CHECKLIST DESIGN

### Sidebar
- [ ] Logo Mokpokpo en haut
- [ ] Search bar avec raccourci clavier
- [ ] Navigation items avec icons + labels
- [ ] Active state visible (background + colored text)
- [ ] Badge counts sur items (si applicable)
- [ ] User profile en bas (avatar + nom + role)
- [ ] Logout button

### Top Navbar
- [ ] Page title + subtitle
- [ ] Search box (optionnel)
- [ ] Notifications bell avec badge count
- [ ] User menu dropdown
- [ ] Responsive hamburger (mobile)

### Stats Cards
- [ ] Icon avec gradient background
- [ ] Valeur principale (grande, bold)
- [ ] Label descriptif
- [ ] Trend indicator (?? + %)
- [ ] Meta info (optionnel)
- [ ] Hover effect (elevate + shadow)

### Tableaux
- [ ] Header avec filtres + actions
- [ ] Checkbox multi-select (optionnel)
- [ ] Colonnes bien espacées
- [ ] Row hover effect
- [ ] Actions buttons groupés
- [ ] Pagination (si > 20 items)
- [ ] Empty state (si 0 items)
- [ ] Loading skeleton

### Forms
- [ ] Labels clairs
- [ ] Inputs stylés
- [ ] Validation en temps réel
- [ ] Messages erreur inline
- [ ] Buttons primary + secondary
- [ ] Loading state submit

---

## ?? PRÊT POUR L'IMPLÉMENTATION

Le design system est complet avec :
- ? Palette de couleurs sobres définie
- ? Composants réutilisables documentés
- ? Structure layout claire
- ? Specs techniques précises
- ? Exemples de code HTML/CSS
- ? Responsive design planifié
- ? Animations et transitions définies

**Prochaine étape : Commencer l'implémentation par le dashboard de ton choix ! ??**
