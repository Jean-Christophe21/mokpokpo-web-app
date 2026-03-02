/**
 * Configuration globale de l'application Mokpokpo
 * Centralise toutes les constantes et paramètres
 */

const AppConfig = {
  /**
   * Configuration API
   */
  api: {
    baseURL: 'https://bd-mokpokokpo.onrender.com',
    timeout: 30000,
    retryAttempts: 3
  },

  /**
   * Configuration Storage
   */
  storage: {
    tokenKey: 'token',
    userKey: 'user',
    cartKey: 'cart',
    useSessionForDashboards: true
  },

  /**
   * Configuration par rôle
   */
  roles: {
    CLIENT: {
      name: 'Client',
      loginPage: 'login.html',
      dashboardPage: 'dashboard.html',
      storage: 'localStorage'
    },
    ADMIN: {
      name: 'Administrateur',
      loginPage: 'admin-login.html',
      dashboardPage: 'admin.html',
      storage: 'sessionStorage'
    },
    GEST_STOCK: {
      name: 'Gestionnaire Stock',
      loginPage: 'stock-login.html',
      dashboardPage: 'stock-dashboard.html',
      storage: 'sessionStorage'
    },
    COMMERCIAL: {
      name: 'Commercial',
      loginPage: 'commercial-login.html',
      dashboardPage: 'commercial-dashboard.html',
      storage: 'sessionStorage'
    }
  },

  /**
   * Configuration UI
   */
  ui: {
    toastDuration: 3000,
    loadingMinDuration: 500,
    debounceDelay: 300,
    throttleDelay: 1000,
    animationDuration: 300
  },

  /**
   * Configuration pagination
   */
  pagination: {
    defaultPageSize: 20,
    pageSizes: [10, 20, 50, 100]
  },

  /**
   * Configuration validations
   */
  validation: {
    minPasswordLength: 6,
    maxPasswordLength: 50,
    phoneRegex: /^(\+228)?[0-9\s]{8,}$/,
    emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },

  /**
   * Configuration formats
   */
  formats: {
    currency: 'fr-FR',
    currencySuffix: ' FCFA',
    dateFormat: 'fr-FR',
    dateOptions: { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    },
    dateTimeOptions: { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }
  },

  /**
   * Messages d'erreur
   */
  messages: {
    error: {
      network: 'Erreur de connexion. Vérifiez votre connexion Internet.',
      unauthorized: 'Session expirée. Veuillez vous reconnecter.',
      forbidden: 'Accès refusé. Permissions insuffisantes.',
      notFound: 'Ressource non trouvée.',
      serverError: 'Erreur serveur. Veuillez réessayer plus tard.',
      validationError: 'Données invalides. Vérifiez vos saisies.'
    },
    success: {
      saved: 'Enregistré avec succès',
      deleted: 'Supprimé avec succès',
      updated: 'Mis à jour avec succès',
      created: 'Créé avec succès'
    },
    info: {
      loading: 'Chargement en cours...',
      processing: 'Traitement en cours...',
      noData: 'Aucune donnée disponible'
    }
  },

  /**
   * Configuration développement
   */
  dev: {
    enableLogs: true,
    enableDebug: false,
    mockData: false
  },

  /**
   * Obtenir l'URL API complète
   */
  getAPIUrl(endpoint) {
    return `${this.api.baseURL}${endpoint}`;
  },

  /**
   * Obtenir la configuration de rôle
   */
  getRoleConfig(role) {
    return this.roles[role] || null;
  },

  /**
   * Logger si activé
   */
  log(...args) {
    if (this.dev.enableLogs) {
      console.log('[AppConfig]', ...args);
    }
  }
};

// Export pour compatibilité modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppConfig;
}

// Disponible globalement
window.AppConfig = AppConfig;

console.log('? Configuration centralisée chargée');
