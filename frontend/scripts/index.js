import { router } from '../router/router.js';
import { components } from '../router/components.js';
import { routes } from '../router/routes.js';
import { accessibilityManager } from './accessibility.js';
import { initializeAccessibleForms } from './form-accessibility.js';
import { initializeAccessibleTables } from './table-accessibility.js';

/**
 * Inicialización principal de la aplicación con accesibilidad completa.
 * Configura el router, verifica la autenticación, carga componentes y activa accesibilidad.
 */
document.addEventListener('DOMContentLoaded', async () => {

  const token = localStorage.getItem('authToken');
  window.isAuthenticated = !!token;

  const App = router({
    components,
    routes,
    templates: {}
  });

  window.App = App;

  // Inicializar accesibilidad global (ÚNICA INSTANCIA)
  console.log('✓ AccesibilityManager inicializado');
  window.accessibilityManager = accessibilityManager;

  App.loadComponent('header', { targetId: 'header', position: 'replace' });
  App.loadComponent('footer', { targetId: 'footer', position: 'replace' });

  if (window.isAuthenticated) {

    const path = location.pathname.replace(/^\/+/, '');
    if (!path || path === 'login') {
      history.replaceState({}, '', '/dashboard');
    }
  } else {

    history.replaceState({}, '', '/login');
  }

  App.init();

  // Inicializar accesibilidad de componentes dinámicos
  initializeAccessibilityForDynamicContent();

  // Mejorar modales con atributos ARIA
  improveModalAccessibility();

  // Agregar event listeners a los links de navegación (solo UNA VEZ con event delegation)
  setupNavigationLinks();

  document.documentElement.classList.remove('app-loading');
});

/**
 * Observa cambios en el DOM para inicializar accesibilidad en contenido dinámico
 */
function initializeAccessibilityForDynamicContent() {
  // Observer para contenido dinámico
  const observer = new MutationObserver(() => {
    // Inicializar formularios accesibles
    initializeAccessibleForms();

    // Inicializar tablas accesibles
    initializeAccessibleTables();

    // Mejorar modales
    document.querySelectorAll('[role="dialog"]:not([data-a11y-configured])').forEach((modal) => {
      if (typeof accessibilityManager.makeDialogAccessible === 'function') {
        accessibilityManager.makeDialogAccessible(modal);
        modal.setAttribute('data-a11y-configured', 'true');
      }
    });

    // Mejorar menús
    document.querySelectorAll('[role="menu"]:not([data-a11y-configured])').forEach((menu) => {
      if (typeof accessibilityManager.makeMenuAccessible === 'function') {
        accessibilityManager.makeMenuAccessible(menu);
        menu.setAttribute('data-a11y-configured', 'true');
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false
  });

  // Inicializar en contenido actual
  initializeAccessibleForms();
  initializeAccessibleTables();
}

  // Exponer funciones globales para debugging
window.initAccessibility = () => {
  initializeAccessibilityForDynamicContent();
  improveModalAccessibility();
  console.log('Accesibilidad re-inicializada');
};

/**
 * Exponer instancia WCAG Navigation
 */
window.wcagNavigation = wcagNavigation;

/**
 * Mejora la accesibilidad de los modales
 */
function improveModalAccessibility() {
  const modals = document.querySelectorAll('[role="dialog"], .modal, [id*="modal"]');
  
  modals.forEach((modal) => {
    // Asegurar que tenga role="dialog"
    if (!modal.hasAttribute('role')) {
      modal.setAttribute('role', 'dialog');
    }

    // Asegurar que tenga aria-modal
    modal.setAttribute('aria-modal', 'true');

    // Mejorar botones de cerrar
    const closeButtons = modal.querySelectorAll('button:last-of-type, [class*="close"], [class*="cancel"]');
    closeButtons.forEach((btn) => {
      if (!btn.hasAttribute('aria-label')) {
        btn.setAttribute('aria-label', 'Cerrar diálogo');
      }
      btn.classList.add('close-modal');
    });

    // Asegurar que todos los botones tengan tipo
    const buttons = modal.querySelectorAll('button');
    buttons.forEach((btn) => {
      if (!btn.hasAttribute('type')) {
        btn.setAttribute('type', 'button');
      }
    });

    // Agregar listener de Escape al modal
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        const closeBtn = modal.querySelector('button:last-of-type, .close-modal, [aria-label*="Cerrar"]');
        if (closeBtn) {
          closeBtn.click();
        } else {
          // Si no hay botón, intentar cerrar de otra forma
          if (modal.classList) {
            modal.classList.add('hidden');
          } else {
            modal.style.display = 'none';
          }
        }
      }
    });

    // Guardar el elemento que abrió el modal
    const openButtons = document.querySelectorAll('button');
    openButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(modal.id)) {
          modal.setAttribute('data-opener-id', btn.id || 'button-' + Math.random());
        }
      });
    });

    // Restaurar focus al cerrar modal
    const originalCloseButtons = modal.querySelectorAll('button');
    originalCloseButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        if (
          btn.classList.contains('close-modal') ||
          btn.textContent.toLowerCase().includes('cancelar') ||
          btn.textContent.toLowerCase().includes('cerrar')
        ) {
          const openerId = modal.getAttribute('data-opener-id');
          if (openerId) {
            setTimeout(() => {
              const opener = document.getElementById(openerId);
              if (opener) {
                opener.focus();
              } else if (window.wcagNavigation && window.wcagNavigation.lastFocusedElement) {
                window.wcagNavigation.lastFocusedElement.focus();
              } else if (window.wcagNavigation) {
                window.wcagNavigation.recoverFocus();
              }
            }, 100);
          }
        }
      });
    });
  });
}

/**
 * Configura event listeners para la navegación
 */
function setupNavigationLinks() {
  // Usar event delegation para manejar clicks en todos los links
  document.removeEventListener('click', handleNavigationClickGlobal);
  document.addEventListener('click', handleNavigationClickGlobal);

  document.removeEventListener('keydown', handleNavigationKeydown);
  document.addEventListener('keydown', handleNavigationKeydown);
}

/**
 * Maneja clicks en links de navegación globalmente
 */
function handleNavigationClickGlobal(e) {
  const link = e.target.closest('a[data-target]');
  if (!link) return;

  e.preventDefault();
  const target = link.getAttribute('data-target');

  if (target && window.App) {
    console.log('Navigation click on target:', target);
    
    // Desactivar todos los focus traps antes de navegar
    if (window.accessibilityManager && window.accessibilityManager.focusTrapStack) {
      while (window.accessibilityManager.focusTrapStack.length > 0) {
        const trap = window.accessibilityManager.focusTrapStack.pop();
        if (trap.element) {
          trap.element.removeEventListener('keydown', trap.onKeyDown);
        }
      }
    }

    window.App.loadRoute(target, {
      targetId: 'contentArea',
      position: 'replace'
    });

    // Anunciar cambio de navegación
    if (window.accessibilityManager) {
      const label = link.getAttribute('aria-label') || link.textContent.trim();
      window.accessibilityManager.announce(`Navegando a ${label}`);
    }
  }
}

/**
 * Maneja navegación por teclado
 */
function handleNavigationKeydown(e) {
  // Solo si está enfocado en un link
  const link = e.target.closest('a[data-target]');
  if (!link) return;

  // Enter o Space para activar link
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    link.click();
  }
}



