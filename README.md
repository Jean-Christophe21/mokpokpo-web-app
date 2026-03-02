# Mokpokpo Web Application

## ?? Vue d'ensemble

Application web de gestion agricole pour la ferme Mokpokpo au Togo. Plateforme complète avec interfaces client et dashboards professionnels pour l'administration, la gestion des stocks et les opérations commerciales.

---

## ?? Démarrage Rapide

### Prérequis
- Navigateur moderne (Chrome, Firefox, Safari, Edge)
- Connexion Internet (pour l'API backend)
- Serveur web local ou hébergement web

### Installation
```bash
# Cloner le repository
git clone https://github.com/Jean-Christophe21/mokpokpo-web-app.git
cd mokpokpo-web-app

# Ouvrir avec un serveur local
# Option 1: Python
python -m http.server 8000

# Option 2: Node.js
npx http-server

# Option 3: PHP
php -S localhost:8000
```

### Accès aux Interfaces
- **Page d'accueil**: `index.html`
- **Espace Client**: `dashboard.html` (après connexion via `login.html`)
- **Dashboard Admin**: `admin.html` (après connexion via `admin-login.html`)
- **Dashboard Stock**: `stock-dashboard.html` (après connexion via `stock-login.html`)
- **Dashboard Commercial**: `commercial-dashboard.html` (après connexion via `commercial-login.html`)

---

## ??? Architecture

### Structure des Fichiers
```
mokpokpo-web-app/
??? index.html              # Page d'accueil avec sélection des rôles
??? login.html              # Connexion clients
??? register.html           # Inscription clients
??? dashboard.html          # Dashboard client
??? products.html           # Catalogue produits
??? cart.html               # Panier d'achat
??? about.html              # A propos
??? contact.html            # Contact
?
??? admin-login.html        # Connexion administrateur
??? admin.html              # Dashboard administrateur
??? admin-new.html          # Version alternative admin (en développement)
?
??? stock-login.html        # Connexion gestionnaire stock
??? stock-dashboard.html    # Dashboard gestion stock
??? stock-dashboard-new.html # Version modernisée (en développement)
?
??? commercial-login.html   # Connexion commercial
??? commercial-dashboard.html # Dashboard commercial
?
??? css/
?   ??? css_bootstrap/      # Bootstrap 5.3.0
?   ??? style.css           # Styles globaux
?   ??? dashboard-components.css # Composants réutilisables dashboards
?
??? js/
?   ??? auth.js             # Gestion authentification et rôles
?   ??? script.js           # Fonctions globales (navbar, cart count)
?   ??? utils.js            # Fonctions utilitaires réutilisables
?   ??? dashboard.js        # Module dashboard client
?   ??? admin-dashboard.js  # Module dashboard admin
?   ??? stock-dashboard.js  # Module dashboard stock
?   ??? stock-dashboard-new.js # Version modernisée stock (en développement)
?   ??? commercial-dashboard.js # Module dashboard commercial
?
??? image/                  # Images et assets
??? docs/                   # Documentation (fichiers .md)
```

---

## ?? Fonctionnalités

### Espace Client
- ? Catalogue de produits avec recherche et filtres
- ? Panier d'achat avec gestion quantités
- ? Historique des commandes
- ? Profil utilisateur
- ? Système d'authentification sécurisé

### Dashboard Admin
- ? Vue d'ensemble avec statistiques globales
- ? Gestion des utilisateurs (CRUD)
- ? Gestion des produits (CRUD)
- ? Gestion des stocks
- ? Suivi des commandes
- ? Analytics et rapports

### Dashboard Stock
- ? Vue d'ensemble inventaire
- ? Liste des produits avec statuts
- ? Enregistrement des récoltes
- ? Historique des mouvements
- ? Alertes stock bas

### Dashboard Commercial
- ? Statistiques de ventes
- ? Gestion des commandes
- ? Création de nouvelles ventes
- ? Liste des clients
- ? Rapports commerciaux

---

## ?? Design System

### Couleurs par Dashboard
```css
Stock:      Vert      #10b981  /* Thème nature/agriculture */
Commercial: Cyan      #0891b2  /* Thème business/ventes */
Admin:      Indigo    #6366f1  /* Thème autorité/contrôle */
Client:     Vert      #10b981  /* Thème cohérent avec marque */
```

### Composants Réutilisables
- Navigation sidebar avec icônes
- Cards statistiques avec gradients
- Tables modernes avec tri et filtres
- Modals d'action
- Toast notifications
- Loading spinners
- Badges de statut
- Empty states

---

## ?? API Backend

### Configuration
```javascript
const API_URL = 'https://bd-mokpokokpo.onrender.com';
```

### Endpoints Principaux
- `POST /token` - Authentification
- `GET /utilisateurs/` - Liste utilisateurs
- `POST /utilisateurs/` - Créer utilisateur
- `GET /produits/` - Liste produits
- `POST /produits/` - Créer produit
- `GET /commandes/` - Liste commandes
- `POST /commandes/` - Créer commande
- `GET /historiques/` - Historique mouvements stock
- `POST /historiques/` - Enregistrer mouvement

### Authentification
Les tokens JWT sont stockés dans:
- `sessionStorage` pour Admin, Stock, Commercial (sécurité renforcée)
- `localStorage` pour Clients (persistance)

---

## ?? Rôles et Permissions

| Rôle | Code | Pages Autorisées | Permissions |
|------|------|------------------|-------------|
| Client | `CLIENT` | dashboard.html, products.html, cart.html | Voir produits, commander |
| Commercial | `COMMERCIAL` | commercial-dashboard.html | Ventes, commandes, clients |
| Gestionnaire Stock | `GEST_STOCK` | stock-dashboard.html | Stocks, récoltes, mouvements |
| Administrateur | `ADMIN` | admin.html | Tous droits, CRUD complet |

---

## ??? Technologies Utilisées

### Frontend
- **HTML5** - Structure sémantique
- **CSS3** - Styles modernes avec variables CSS
- **Bootstrap 5.3.0** - Framework UI
- **Vanilla JavaScript** - Logique applicative (sans framework)

### Backend (API externe)
- **FastAPI** - Framework Python
- **PostgreSQL** - Base de données
- Hébergé sur **Render.com**

---

## ?? Responsive Design

Application entièrement responsive:
- **Desktop** (?1200px): Layout complet avec sidebar
- **Tablet** (768px-1199px): Sidebar réduite, colonnes adaptées
- **Mobile** (<768px): Menu hamburger, single column

---

## ?? Sécurité

- ? Authentification JWT
- ? Validation côté client et serveur
- ? Protection des routes par rôle
- ? Sanitization des inputs
- ? HTTPS pour API
- ? Storage sécurisé des tokens

---

## ?? Tests

### Tests Manuels
Voir les checklists détaillées:
- `ADMIN_DASHBOARD_TEST_CHECKLIST.md`
- `STOCK_DASHBOARD_TEST_CHECKLIST.md`

### Tests de Base
1. Ouvrir `index.html`
2. Tester connexion avec chaque rôle
3. Vérifier affichage des statistiques
4. Tester navigation entre sections
5. Vérifier responsive sur mobile

---

## ?? Documentation

### Guides Utilisateur
- `QUICK_REFERENCE.md` - Référence rapide
- `GUIDE_REFERENCE.md` - Guide complet

### Documentation Technique
- `DESIGN_SYSTEM.md` - Système de design
- `PLAN_MODERNISATION.md` - Plan de modernisation
- `EXECUTIVE_SUMMARY.md` - Résumé exécutif

### Guides par Dashboard
- `ADMIN_DASHBOARD_QUICKSTART.md`
- `STOCK_DASHBOARD_QUICKSTART.md`
- `COMMERCIAL_DASHBOARD_COMPLETE.md`

---

## ?? Résolution de Problèmes

### Problème: "Session expirée" au chargement
**Solution**: Le token JWT a expiré. Reconnectez-vous.

### Problème: Statistiques ne s'affichent pas
**Solution**: 
1. Vérifier la connexion Internet
2. Ouvrir la console (F12) et vérifier les erreurs API
3. Vérifier que l'API backend est accessible: https://bd-mokpokokpo.onrender.com

### Problème: "Accès refusé"
**Solution**: Vous n'avez pas le bon rôle. Connectez-vous avec un compte ayant les permissions appropriées.

### Problème: Panier ne s'affiche pas
**Solution**: Le panier est stocké dans localStorage. Vérifiez que le stockage n'est pas bloqué par votre navigateur.

---

## ?? En Développement

### Versions Alternatives (En cours)
- `admin-new.html` + `js/admin-dashboard-new.js` (Interface admin v2)
- `stock-dashboard-new.html` + `js/stock-dashboard-new.js` (Interface stock v2)

### Fonctionnalités Futures
- [ ] Système de paiement en ligne
- [ ] Notifications push
- [ ] Chat support client
- [ ] Export PDF des rapports
- [ ] Application mobile (React Native)
- [ ] Mode sombre (dark mode)

---

## ?? Support

### Contact
- **Email**: contact@mokpokpo.tg
- **Téléphone**: +228 XX XX XX XX
- **Localisation**: Lomé, Togo

### Contribution
Les contributions sont les bienvenues! Pour contribuer:
1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---

## ?? Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

---

## ?? Remerciements

- Bootstrap pour le framework UI
- L'équipe Mokpokpo pour la vision du projet
- Tous les contributeurs

---

**Version**: 2.0.0  
**Dernière mise à jour**: Janvier 2025  
**Statut**: ? Production Ready (85% complété)
