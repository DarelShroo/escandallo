import { notifications } from './notification.js';

// This logic assumes all sections are present in the DOM. If using a router to load sections dynamically, this needs to be adapted.
/**
 * Inicializa el componente Sidebar.
 * Gestiona la navegación y el resaltado de la ruta activa.
 */
export function init() {
    initSidebar();
}

// This logic assumes all sections are present in the DOM. If using a router to load sections dynamically, this needs to be adapted.
const initSidebar = () => {
    const sidebarLinks = document.querySelectorAll('.sidebar ul li a[data-target]');

    // Role Check
    const token = localStorage.getItem('authToken');
    let userRole = null;
    if (token) {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const payload = JSON.parse(jsonPayload);
            userRole = payload.rol;
        } catch (e) {
            console.error('Error decoding token for role check:', e);
        }
    }

    if (userRole !== 'admin') {
        const usuariosLink = document.querySelector('.sidebar ul li a[data-target="usuarios"]');
        if (usuariosLink) {
            usuariosLink.parentElement.style.display = 'none';
        }
    }

    if (sidebarLinks.length) {
        sidebarLinks.forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Quitar 'bg-gray-100' y 'text-gray-900' de todos
                sidebarLinks.forEach((a) => {
                    a.classList.remove('bg-gray-100', 'text-gray-900');
                    a.classList.add('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
                });

                // Activar el enlace actual
                link.classList.remove('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
                link.classList.add('bg-gray-100', 'text-gray-900');

                // Cargar la ruta correspondiente en el contentArea
                const target = link.getAttribute('data-target');
                if (window.App) {
                    window.App.loadRoute(target, { targetId: 'contentArea', position: 'replace' });
                } else {
                    console.error('App instance not found');
                }
            });
        });
    }

    // Listen for route changes to update active state
    window.addEventListener('route-changed', (e) => {
        const route = e.detail.route;
        const activeLink = document.querySelector(`.sidebar ul li a[data-target="${route}"]`);

        if (activeLink) {
            sidebarLinks.forEach((a) => {
                a.classList.remove('bg-gray-100', 'text-gray-900');
                a.classList.add('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
            });
            activeLink.classList.remove('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
            activeLink.classList.add('bg-gray-100', 'text-gray-900');
        }
    });

    // Logout Logic
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();

            // Clear token and auth state
            localStorage.removeItem('authToken');
            window.isAuthenticated = false;

            console.log('User logged out');

            // Redirect to login
            if (window.App) {
                window.App.loadRoute('login', { targetId: 'main', position: 'replace' });
                notifications.show('Info', 'Has cerrado sesión correctamente', 'info');
            }
        });
    }
};
