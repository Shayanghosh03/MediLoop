// Main application JavaScript
const MEDILOOP_AUTH_KEY = 'user';

function getCurrentUser() {
    try {
        const user = localStorage.getItem(MEDILOOP_AUTH_KEY);
        return user ? JSON.parse(user) : null;
    } catch (error) {
        return null;
    }
}

function isLoggedIn() {
    return !!getCurrentUser();
}

function checkProtectedPage() {
    const protectedPages = ['/donate', '/find', '/deliver', '/profile', '/verify'];
    const currentPath = window.location.pathname;
    
    if (protectedPages.some(page => currentPath.includes(page)) && !isLoggedIn()) {
        window.location.href = '/login';
    }
}

// Check protected pages on load
document.addEventListener('DOMContentLoaded', checkProtectedPage);
