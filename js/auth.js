// Authentication Module - Optimized
const API_URL = 'https://bd-mokpokokpo.onrender.com';

// Role-based redirect mapping
const ROLE_REDIRECTS = {
    'ADMIN': 'admin-dashboard.html',
    'GEST_STOCK': 'stock-dashboard.html',
    'GEST_COMMERCIAL': 'commercial-dashboard.html',
    'CLIENT': 'dashboard.html'
};

// Roles that require session storage
const TEMPORARY_SESSION_ROLES = ['ADMIN', 'GEST_STOCK', 'GEST_COMMERCIAL'];

// Pages accessible by each role
const ROLE_PAGES = {
    'ADMIN': ['admin-dashboard.html', 'admin-login.html', 'index.html'],
    'GEST_STOCK': ['stock-dashboard.html', 'stock-login.html', 'index.html'],
    'GEST_COMMERCIAL': ['commercial-dashboard.html', 'commercial-login.html', 'index.html'],
    'CLIENT': ['dashboard.html', 'index.html']
};

const PUBLIC_PAGES = ['index.html', 'admin-login.html', 'stock-login.html', 'commercial-login.html'];

const ROLE_NAMES = {
    'ADMIN': 'administrateurs',
    'GEST_STOCK': 'gestionnaires de stock',
    'GEST_COMMERCIAL': 'commerciaux',
    'CLIENT': 'clients'
};

const LOGIN_PAGES = {
    'ADMIN': 'admin-login.html',
    'GEST_STOCK': 'stock-login.html',
    'GEST_COMMERCIAL': 'commercial-login.html',
    'CLIENT': 'login.html'
};

// Cache for decoded tokens
const tokenCache = new Map();

function normalizeRole(role) {
    if (!role) return '';
    return String(role).toUpperCase().trim().replace(/^ROLE_/, '');
}

function rolesMatch(actualRole, expectedRole) {
    return normalizeRole(actualRole) === normalizeRole(expectedRole);
}

// Get storage type based on role
function getStorageType(role) {
    return TEMPORARY_SESSION_ROLES.includes(role) ? sessionStorage : localStorage;
}

// Get token from appropriate storage
function getToken() {
    return sessionStorage.getItem('token')
        || localStorage.getItem('token')
        || sessionStorage.getItem('access_token')
        || localStorage.getItem('access_token')
        || sessionStorage.getItem('stock_token')
        || localStorage.getItem('stock_token');
}

function readUserFromStorage(storage, key) {
    const raw = storage.getItem(key);
    if (!raw) return null;

    try {
        return JSON.parse(raw);
    } catch (_) {
        storage.removeItem(key);
        return null;
    }
}

// Get current user from appropriate storage
function getCurrentUser() {
    const fromSession = readUserFromStorage(sessionStorage, 'currentUser')
        || readUserFromStorage(sessionStorage, 'user')
        || readUserFromStorage(sessionStorage, 'stock_user');
    if (fromSession) return fromSession;

    const fromLocal = readUserFromStorage(localStorage, 'currentUser')
        || readUserFromStorage(localStorage, 'user')
        || readUserFromStorage(localStorage, 'stock_user');
    if (fromLocal) return fromLocal;

    const token = getToken();
    if (token) {
        const decoded = decodeJWT(token);
        if (decoded) {
            const rebuiltUser = extractUserFromToken(decoded, decoded.email || null);
            if (rebuiltUser && rebuiltUser.role) {
                saveAuthData(token, rebuiltUser);
                return rebuiltUser;
            }
        }
    }

    return null;
}

// Save auth data to appropriate storage
function saveAuthData(token, user) {
    const userJson = JSON.stringify(user);

    sessionStorage.setItem('token', token);
    sessionStorage.setItem('access_token', token);
    sessionStorage.setItem('currentUser', userJson);
    sessionStorage.setItem('user', userJson);

    localStorage.setItem('token', token);
    localStorage.setItem('access_token', token);
    localStorage.setItem('currentUser', userJson);
    localStorage.setItem('user', userJson);

    // Stock-specific mirror keys for resilience on stock pages
    sessionStorage.setItem('stock_token', token);
    sessionStorage.setItem('stock_user', userJson);
    localStorage.setItem('stock_token', token);
    localStorage.setItem('stock_user', userJson);
}

// Clear all auth data
function clearAuthData() {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('currentUser');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('stock_token');
    sessionStorage.removeItem('stock_user');
    sessionStorage.removeItem('justLoggedIn');

    localStorage.removeItem('token');
    localStorage.removeItem('access_token');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('user');
    localStorage.removeItem('stock_token');
    localStorage.removeItem('stock_user');
}

// Check if page is allowed for role
function isPageAllowedForRole(role, currentPage) {
    const page = currentPage || window.location.pathname.split('/').pop() || 'index.html';
    const allowedPages = ROLE_PAGES[role] || [];
    return allowedPages.includes(page);
}

// Decode JWT token with caching
function decodeJWT(token) {
    // Check cache first
    if (tokenCache.has(token)) {
        return tokenCache.get(token);
    }
    
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64).split('').map(c => 
                '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
            ).join('')
        );
        const decoded = JSON.parse(jsonPayload);
        tokenCache.set(token, decoded);
        return decoded;
    } catch (error) {
        console.error('JWT decode error');
        return null;
    }
}

// Extract user info from decoded token
function extractUserFromToken(decodedToken, email) {
    const rawRole = decodedToken.role || decodedToken.user_role || decodedToken.type_utilisateur || decodedToken.type;
    const normalizedRole = normalizeRole(rawRole);
    
    return {
        id: decodedToken.sub || decodedToken.user_id || decodedToken.id || decodedToken.id_utilisateur,
        email: decodedToken.email || decodedToken.mail || email,
        role: normalizedRole,
        nom: decodedToken.nom || decodedToken.name || decodedToken.last_name || decodedToken.lastname,
        prenom: decodedToken.prenom || decodedToken.first_name || decodedToken.firstname || decodedToken.given_name
    };
}

// Handle role login
async function handleRoleLogin(form, expectedRole = null) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email')?.value;
        const password = document.getElementById('password')?.value;
        
        if (!email || !password) {
            showLoginError('Email et mot de passe requis');
            return;
        }
        
        const errorDiv = document.getElementById('loginError');
        const errorMessage = document.getElementById('errorMessage');
        const submitBtn = form.querySelector('button[type="submit"]');
        
        if (errorDiv) errorDiv.classList.add('d-none');
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Connexion...';
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ username: email, password })
            });

            if (response.ok) {
                const data = await response.json();
                const decodedToken = decodeJWT(data.access_token);
                
                if (!decodedToken) {
                    throw new Error('Impossible de décoder le token JWT');
                }
                
                const user = extractUserFromToken(decodedToken, email);
                
                if (!user.role) {
                    throw new Error('Le token JWT ne contient pas d\'information de rôle');
                }
                
                if (expectedRole && !rolesMatch(user.role, expectedRole)) {
                    const roleName = ROLE_NAMES[expectedRole] || 'utilisateurs';
                    showLoginError(`Accès refusé. Cette page est réservée aux ${roleName}.`);
                    resetLoginButton(submitBtn);
                    return;
                }
                
                saveAuthData(data.access_token, user);
                sessionStorage.setItem('justLoggedIn', 'true');
                
                // Success animation
                if (submitBtn) {
                    submitBtn.className = submitBtn.className.replace(/btn-\w+/g, 'btn-success');
                    submitBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="me-2"><polyline points="20 6 9 17 4 12"></polyline></svg>Succès!';
                }
                
                setTimeout(() => {
                    window.location.href = ROLE_REDIRECTS[user.role] || 'index.html';
                }, 1200);
            } else {
                const data = await response.json().catch(() => ({ detail: 'Erreur inconnue' }));
                const errorText = getErrorMessage(response.status, data);
                showLoginError(errorText);
            }
        } catch (error) {
            const errorText = getErrorMessage(0, { detail: error.message });
            showLoginError(errorText);
        } finally {
            if (submitBtn && !submitBtn.className.includes('btn-success')) {
                resetLoginButton(submitBtn);
            }
        }
    });
}

// Helper functions
function showLoginError(message) {
    const errorDiv = document.getElementById('loginError');
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.textContent = message;
    }
    if (errorDiv) {
        errorDiv.classList.remove('d-none');
    }
}

function resetLoginButton(submitBtn) {
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Se connecter';
    }
}

function getErrorMessage(status, data) {
    if (status === 404) {
        return 'Service de connexion introuvable. Vérifiez le backend.';
    } else if (status === 401) {
        return 'Email ou mot de passe incorrect';
    } else if (status === 422) {
        return 'Format de données invalide';
    } else if (status === 0) {
        if (data.detail.includes('Failed to fetch')) {
            return 'Impossible de contacter le serveur.';
        }
        return 'Erreur de connexion: ' + data.detail;
    }
    return data.detail || 'Erreur de connexion';
}

// Initialize login forms
function initAdminLogin() {
    const form = document.getElementById('adminLoginForm');
    if (form) handleRoleLogin(form, 'ADMIN');
}

function initStockLogin() {
    const form = document.getElementById('stockLoginForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email')?.value?.trim();
        const password = document.getElementById('password')?.value;
        const submitBtn = form.querySelector('button[type="submit"]');

        if (!email || !password) {
            showLoginError('Email et mot de passe requis');
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Connexion...';
        }

        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ username: email, password })
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({ detail: 'Erreur inconnue' }));
                throw new Error(getErrorMessage(response.status, data));
            }

            const data = await response.json();
            const decodedToken = decodeJWT(data.access_token);
            if (!decodedToken) {
                throw new Error('Impossible de décoder le token JWT');
            }

            const user = extractUserFromToken(decodedToken, email);
            if (!rolesMatch(user.role, 'GEST_STOCK')) {
                throw new Error('Accès refusé. Cette page est réservée aux gestionnaires de stock.');
            }

            saveAuthData(data.access_token, user);
            window.location.href = 'stock-dashboard.html';
        } catch (error) {
            showLoginError(error.message || 'Erreur de connexion');
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Se connecter';
            }
        }
    });
}

function initCommercialLogin() {
    const form = document.getElementById('commercialLoginForm');
    if (form) handleRoleLogin(form, 'GEST_COMMERCIAL');
}

function initClientLogin() {
    const form = document.getElementById('loginForm');
    if (form) handleRoleLogin(form, 'CLIENT');
}

// Check page access
function checkPageAccess(requiredRole) {
    const token = getToken();
    const currentUser = getCurrentUser();
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (!token || !currentUser) {
        const isJustLoggedIn = sessionStorage.getItem('justLoggedIn') === 'true';
        if (isJustLoggedIn) {
            sessionStorage.removeItem('justLoggedIn');
            setTimeout(() => {
                if (getToken() && getCurrentUser()) {
                    window.location.reload();
                } else {
                    redirectToLogin(requiredRole, currentPage);
                }
            }, 300);
        } else {
            redirectToLogin(requiredRole, currentPage);
        }
        return false;
    }
    
    if (requiredRole && !rolesMatch(currentUser.role, requiredRole)) {
        alert('Accès refusé. Vous n\'avez pas les permissions nécessaires.');
        window.location.href = ROLE_REDIRECTS[normalizeRole(currentUser.role)] || 'index.html';
        return false;
    }
    
    if (!isPageAllowedForRole(normalizeRole(currentUser.role), currentPage)) {
        alert('Accès refusé. Cette page n\'est pas accessible avec votre rôle.');
        window.location.href = ROLE_REDIRECTS[normalizeRole(currentUser.role)] || 'index.html';
        return false;
    }
    
    return true;
}

function redirectToLogin(requiredRole, currentPage) {
    if (!currentPage.includes('login.html') && currentPage !== 'index.html') {
        window.location.href = LOGIN_PAGES[requiredRole] || LOGIN_PAGES['CLIENT'];
    }
}

// Verify access for any page
function verifyAccess() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    if (PUBLIC_PAGES.includes(currentPage)) {
        return true;
    }
    
    const currentUser = getCurrentUser();
    if (currentUser) {
        const normalizedUserRole = normalizeRole(currentUser.role);
        if (!isPageAllowedForRole(normalizedUserRole, currentPage)) {
            alert('Accès refusé. Cette page n\'est pas accessible avec votre rôle.');
            window.location.href = ROLE_REDIRECTS[normalizedUserRole] || 'index.html';
            return false;
        }
    }
    
    return true;
}

// Logout
function logout() {
    clearAuthData();
    tokenCache.clear();
    window.location.href = 'index.html';
}

// Prevent back button access after logout
window.addEventListener('pageshow', function(event) {
    const currentUser = getCurrentUser();
    if (currentUser && TEMPORARY_SESSION_ROLES.includes(currentUser.role) && event.persisted) {
        window.location.reload();
    }
});
