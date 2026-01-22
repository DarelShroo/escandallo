import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';

/**
 * Inicializa el componente Sidebar con accesibilidad completa.
 * Gestiona la navegación, resaltado de ruta activa y accesibilidad por teclado.
 */
export function init() {
    // Safety check: Esperar a que window.App esté disponible
    if (!window.App) {
        console.warn('⚠️  window.App no está disponible aún, reintentando en 100ms...');
        setTimeout(() => {
            init();
        }, 100);
        return;
    }

    console.log('✅ Inicializando sidebar (window.App disponible)');
    initSidebar();
    setupSidebarAccessibility();
    setupLogout();
}

const initSidebar = () => {
    // Decodificar rol del usuario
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
            console.log('👤 Rol del usuario detectado:', userRole);
        } catch (e) {
            console.error('Error decoding token for role check:', e);
        }
    }

    // Ocultar enlaces según rol - Buscar con selector más específico
    if (userRole !== 'admin') {
        // Ocultar en sidebar
        let usuariosLink = document.querySelector('a[data-target="usuarios"]');
        let count = 0;
        
        // Buscar todos los elementos con data-target="usuarios"
        document.querySelectorAll('a[data-target="usuarios"]').forEach((link) => {
            const liElement = link.closest('li');
            if (liElement) {
                liElement.classList.add('sidebar-hidden');
                liElement.style.cssText = 'display: none !important; visibility: hidden !important; height: 0 !important; overflow: hidden !important;';
                count++;
            } else {
                // Si no hay li (móvil), ocultar el link directamente
                link.classList.add('sidebar-hidden');
                link.style.cssText = 'display: none !important; visibility: hidden !important; height: 0 !important; overflow: hidden !important;';
                count++;
            }
        });
        
        if (count > 0) {
            console.log(`✓ ${count} enlace(s) de usuarios oculto(s) (usuario no administrador)`);
        } else {
            console.warn('⚠️  No se encontró ningún enlace de usuarios para ocultar');
        }
    } else {
        console.log('✓ Enlace de usuarios visible (usuario administrador)');
    }

    // AHORA obtener los links del sidebar que NO están ocultos
    const sidebarLinks = document.querySelectorAll('a[data-target]:not(.sidebar-hidden)');
    console.log('📍 Links del sidebar encontrados:', sidebarLinks.length);

    if (sidebarLinks.length) {
        sidebarLinks.forEach((link) => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation(); // Evitar conflicto con index.js global handler

                // Cargar ruta
                const target = link.getAttribute('data-target');
                console.log('🖱️  Click en sidebar:', target);
                
                if (window.App) {
                    window.App.loadRoute(target, { targetId: 'contentArea', position: 'replace' });
                    // Anunciar navegación
                    const linkText = link.textContent.trim();
                    accessibilityManager.announce(`Navegando a ${linkText}`);
                } else {
                    console.error('❌ App instance not found');
                }
            });
        });
    }

    // Escuchar cambios de ruta
    window.addEventListener('route-changed', (e) => {
        const route = e.detail.route;
        const activeLink = document.querySelector(`.sidebar ul li a[data-target="${route}"]`);

        // Resetear todos (excepto los ocultos)
        const allVisibleLinks = document.querySelectorAll('.sidebar ul li a[data-target]:not(.sidebar-hidden)');
        allVisibleLinks.forEach((a) => {
            a.classList.remove('bg-gray-100', 'text-gray-900');
            a.classList.add('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
            a.setAttribute('aria-current', 'false');
            a.setAttribute('tabindex', '-1'); 
        });

        if (activeLink && !activeLink.classList.contains('sidebar-hidden')) {
            activeLink.classList.remove('text-gray-600', 'hover:bg-gray-50', 'hover:text-gray-900');
            activeLink.classList.add('bg-gray-100', 'text-gray-900');
            activeLink.setAttribute('aria-current', 'page');
            // Mantener tabindex 0 en el activo para que sea alcanzable via tab
            activeLink.setAttribute('tabindex', '0'); 
        }
    });
};

/**
 * Configura accesibilidad del sidebar
 */
const setupSidebarAccessibility = () => {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    // Configurar nav como región
    const nav = sidebar.querySelector('nav') || sidebar.closest('nav');
    if (nav) {
        nav.setAttribute('role', 'navigation');
        nav.setAttribute('aria-label', 'Navegación principal');
    } else {
        sidebar.setAttribute('role', 'navigation');
        sidebar.setAttribute('aria-label', 'Navegación principal');
    }

    // Configurar lista como menu
    const ul = sidebar.querySelector('ul');
    if (ul) {
        ul.setAttribute('role', 'menubar');
    }

    // Configurar items como menu items
    const links = sidebar.querySelectorAll('li a[data-target]:not(.sidebar-hidden)');
    links.forEach((link, index) => {
        link.setAttribute('role', 'menuitem');
        // Inicialmente solo el activo o el primero es focuseable
        const isActive = link.getAttribute('aria-current') === 'page';
        // Si ningun link está activo (ej: inicio), el primero es 0. Si hay uno activo, ese es 0.
        // Pero esperemos a route-changed o usemos logica simple inicial:
        // Si no hay activo, index 0 es '0'.
        // NOTA: route-changed corre después, pero aquí inicializamos.
        if (!isActive && index !== 0) {
             link.setAttribute('tabindex', '-1');
        } else if (isActive) {
             link.setAttribute('tabindex', '0');
        } else if (index === 0) {
             link.setAttribute('tabindex', '0');
        }


        // Navegación por teclas de dirección
        link.addEventListener('keydown', (e) => {
            const items = Array.from(links);
            const currentIndex = items.indexOf(link);

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    e.stopPropagation();
                    const nextIndex = (currentIndex + 1) % items.length; // Cicla al inicio
                    items.forEach(i => i.setAttribute('tabindex', '-1'));
                    items[nextIndex].setAttribute('tabindex', '0');
                    items[nextIndex].focus();
                    break;

                case 'ArrowRight':
                    e.preventDefault();
                    e.stopPropagation();
                    // Mover foco al área principal
                    const mainContent = document.getElementById('contentArea') || document.querySelector('main');
                    if (mainContent) {
                        const firstFocusable = accessibilityManager.getFocusableElements(mainContent)[0];
                        if (firstFocusable) {
                            firstFocusable.focus();
                        } else {
                            // Si no hay nada focusable, enfocar el contenedor mismo si tiene tabindex
                            if (mainContent.hasAttribute('tabindex')) {
                                mainContent.focus();
                            }
                        }
                    }
                    break;

                case 'ArrowUp':
                case 'ArrowLeft': // Left is generally "back" or "up" in vertical lists, but here we can keep it as Up or do nothing if already at left
                     // Let's keep Left/Up as previous item for symmetry in list navigation, unless user wants Left to go somewhere else.
                     // But typically Left in a sidebar might mean "collapse" or nothing.
                     // Given the request "si existe un boton ubicado en el lado derecho debería poder hacer click en la flecha derecha e ir a ese item",
                     // it implies spatial navigation.
                     // Let's keep Up/Left as "Previous" for now to allow full list navigation,
                     // but maybe Left simply does nothing if we want strict spatial.
                     // The user asked for linear NOT to be the only way.
                     // Let's keep Up as previous, and maybe Left does nothing or acts like Up.
                     // For now, let's keep the existing behaviour for Up/Left to ensure list is navigable.
                    e.preventDefault();
                    e.stopPropagation();
                    const prevIndex = (currentIndex - 1 + items.length) % items.length; // Cicla al final
                    items.forEach(i => i.setAttribute('tabindex', '-1'));
                    items[prevIndex].setAttribute('tabindex', '0');
                    items[prevIndex].focus();
                    break;

                case 'Home':
                    e.preventDefault();
                    e.stopPropagation();
                    items.forEach(i => i.setAttribute('tabindex', '-1'));
                    items[0].setAttribute('tabindex', '0');
                    items[0].focus();
                    break;

                case 'End':
                    e.preventDefault();
                    e.stopPropagation();
                    items.forEach(i => i.setAttribute('tabindex', '-1'));
                    items[items.length - 1].setAttribute('tabindex', '0');
                    items[items.length - 1].focus();
                    break;

                case 'Enter':
                case ' ':
                    e.preventDefault();
                    e.stopPropagation();
                    // Simular click para reusar la lógica
                    link.click(); 
                    break;
            }
        });
    });

    // Manejar focus
    links.forEach((link) => {
        link.addEventListener('focus', () => {
            link.setAttribute('tabindex', '0');
        });

        link.addEventListener('blur', () => {
            if (!link.classList.contains('bg-gray-100')) {
                link.setAttribute('tabindex', '-1');
            }
        });
    });

    // Agregar atajo global para ir al sidebar (Ctrl+Alt+N)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'n') {
            e.preventDefault();
            const firstLink = links[0];
            if (firstLink) {
                firstLink.focus();
                accessibilityManager.announce('Foco en navegación principal');
            }
        }
    });
};

/**
 * Configura la lógica de logout
 */
const setupLogout = () => {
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
