// Frontend Logic - Optimized

// Throttle helper for scroll events
const throttle = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Cache for DOM elements
const domCache = {
    navbar: null,
    cartBadges: null
};

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    checkAuth();
    initScrollEffects();
    initNavbarAnimation();
});

// Navbar scroll animation with throttling
function initNavbarAnimation() {
    domCache.navbar = document.querySelector('.navbar');
    if (!domCache.navbar) return;
    
    const handleScroll = throttle(() => {
        if (window.scrollY > 50) {
            domCache.navbar.classList.add('scrolled');
        } else {
            domCache.navbar.classList.remove('scrolled');
        }
    }, 50);
    
    window.addEventListener('scroll', handleScroll, { passive: true });
}

// Scroll animations with Intersection Observer
function initScrollEffects() {
    const elements = document.querySelectorAll('.feature-card, .card-product, .stat-item');
    if (elements.length === 0) return;
    
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        }
    );
    
    elements.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

// Update cart count efficiently
function updateCartCount() {
    try {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]');
        const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const badges = document.querySelectorAll('.cart-badge');
        badges.forEach(badge => {
            badge.textContent = cartCount;
            badge.style.display = cartCount === 0 ? 'none' : 'flex';
        });
    } catch (e) {
        console.error('Error updating cart count');
    }
}

// Authentication check
function checkAuth() {
    const token = sessionStorage.getItem('token') || localStorage.getItem('token');
    const currentUser = getCurrentUser();
    
    const authLinks = document.getElementById('auth-links');
    const userLinks = document.getElementById('user-links');
    
    if (!authLinks || !userLinks) return;
    
    if (token && currentUser) {
        authLinks.classList.add('d-none');
        userLinks.classList.remove('d-none');
        
        const userNameDisplay = document.getElementById('userNameDisplay');
        if (userNameDisplay) {
            userNameDisplay.textContent = currentUser.prenom || 'Mon Compte';
        }
    } else {
        authLinks.classList.remove('d-none');
        userLinks.classList.add('d-none');
    }
}

// Logout
function logout() {
    clearAuthData();
    window.location.href = 'index.html';
}
