import { accessibilityManager } from '../scripts/accessibility.js';

/**
 * Inicializa la lógica básica de modales con accesibilidad mejorada.
 */
export function init() {
    initModal();
    setupModalAccessibility();
}

const initModal = () => {
    const modal = document.getElementById('modalProducto');
    const cerrarBtns = document.querySelectorAll('.cerrar, .close-modal');

    if (modal) {
        cerrarBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                closeModalAccessible(modal);
            });
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModalAccessible(modal);
            }
        });
    }
};

/**
 * Configura accesibilidad en todos los modales
 */
const setupModalAccessibility = () => {
    // Observa nuevos modales agregados dinámicamente
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === 1) { // Element node
                    if (node.classList && node.classList.contains('modal') || 
                        (node.id && node.id.includes('modal'))) {
                        makeModalAccessible(node);
                    }
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Configura modales existentes
    document.querySelectorAll('[role="dialog"], .modal, [id*="modal"]').forEach((modal) => {
        makeModalAccessible(modal);
    });
};

/**
 * Hace un modal accesible
 */
const makeModalAccessible = (modal) => {
    if (modal.hasAttribute('data-a11y-configured')) return;

    // Configurar atributos ARIA
    if (!modal.hasAttribute('role')) {
        modal.setAttribute('role', 'dialog');
    }
    modal.setAttribute('aria-modal', 'true');

    // Buscar título
    const title = modal.querySelector('h1, h2, h3, .modal-title, [aria-label]');
    if (title) {
        const titleId = accessibilityManager.generateId(title);
        modal.setAttribute('aria-labelledby', titleId);
    }

    // Buscar descripción
    const description = modal.querySelector('.modal-description, [aria-describedby]');
    if (description) {
        const descId = accessibilityManager.generateId(description);
        modal.setAttribute('aria-describedby', descId);
    }

    // Configurar botón de cerrar
    const closeBtn = modal.querySelector('.cerrar, [aria-label="Cerrar"], .close-btn');
    if (closeBtn) {
        closeBtn.setAttribute('aria-label', 'Cerrar diálogo');
        closeBtn.setAttribute('type', 'button');
    }

    // Hacer overlay no focusable
    const overlay = modal.querySelector('[aria-hidden="true"]');
    if (overlay) {
        overlay.setAttribute('aria-hidden', 'true');
        overlay.setAttribute('tabindex', '-1');
    }

    modal.setAttribute('data-a11y-configured', 'true');

    // Agregar listeners de accesibilidad
    modal.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            e.preventDefault();
            closeModalAccessible(modal);
        }
    });

    // REMOVED: Focus trap observer was preventing user interactions
    // Focus trap is now only activated manually if needed, not automatically
};

/**
 * Cierra modal con accesibilidad
 */
const closeModalAccessible = (modal) => {
    if (!modal) return;

    // Soporte para diferentes métodos de ocultamiento
    if (modal.style.display !== undefined) {
        modal.style.display = 'none';
    }
    if (modal.classList) {
        modal.classList.add('hidden');
    }

    accessibilityManager.deactivateFocusTrap(modal);
    modal.removeAttribute('data-focus-trapped');

    // Usar FocusManager si está disponible
    if (window.focusManager) {
        window.focusManager.registerModalClose();
    }

    // Anunciar cierre
    accessibilityManager.announce('Diálogo cerrado');
};

/**
 * Abre modal con accesibilidad
 */
export const openModalAccessible = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    makeModalAccessible(modal);

    modal.style.display = 'block';
    modal.classList.remove('hidden');

    // Activate focus trap (which also sets initial focus)
    accessibilityManager.activateFocusTrap(modal);
    modal.setAttribute('data-focus-trapped', 'true');

    accessibilityManager.announce('Diálogo abierto');
};

/**
 * Cierra modal
 */
export const closeModal = closeModalAccessible;
