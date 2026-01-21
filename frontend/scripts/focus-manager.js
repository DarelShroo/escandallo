/**
 * Focus Manager SIMPLIFICADO - Sistema único de navegación por teclado
 * NOTA: Este módulo se mantiene solo para compatibilidad
 * El sistema real está en accessibility.js
 */

export class FocusManager {
  constructor() {
    this.focusStack = [];
    this.currentModal = null;
    this.lastFocusedBeforeModal = null;
    // NO inicializar automáticamente para evitar conflictos
    console.log('FocusManager: Usando sistema de accessibility.js');
  }

  /**
   * Métodos stub para compatibilidad
   */
  init() {
    console.warn('FocusManager.init() is deprecated - use accessibilityManager instead');
  }

  /**
   * Rastrea el elemento que tiene focus
   */
  trackFocus() {
    document.addEventListener('focus', (e) => {
      if (e.target && e.target !== document && e.target !== window) {
        this.focusStack.push(e.target);
        // Mantener solo los últimos 10 elementos
        if (this.focusStack.length > 10) {
          this.focusStack.shift();
        }
      }
    }, true);
  }

  /**
   * Configura la tecla Escape para cerrar modales
   */
  setupEscapeKey() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModal = document.querySelector('[role="dialog"]:not(.hidden), .modal:not(.hidden)');
        if (openModal) {
          e.preventDefault();
          this.closeModalAndRecover(openModal);
        }
      }
    });
  }

  /**
   * Crea y configura los skip links
   */
  setupSkipLinks() {
    // Verificar si ya existen skip links
    if (document.getElementById('skip-links')) {
      return;
    }

    const skipLinksContainer = document.createElement('nav');
    skipLinksContainer.id = 'skip-links';
    skipLinksContainer.setAttribute('aria-label', 'Saltos de navegación');
    skipLinksContainer.style.cssText = `
      position: absolute;
      top: -9999px;
      left: -9999px;
      width: auto;
      height: auto;
      overflow: hidden;
    `;

    const skipLinks = [
      { target: 'sidebar', label: 'Ir al menú de navegación', shortcut: '(Alt+N)' },
      { target: 'contentArea', label: 'Ir al contenido principal', shortcut: '(Alt+C)' },
      { target: 'primary-action', label: 'Ir al botón principal', shortcut: '(Alt+A)' },
    ];

    skipLinks.forEach(({ target, label, shortcut }) => {
      const link = document.createElement('a');
      link.href = `#${target}`;
      link.textContent = `${label} ${shortcut}`;
      link.style.cssText = `
        display: block;
        padding: 8px 12px;
        margin: 4px 0;
        background: #000;
        color: #fff;
        text-decoration: none;
        border: 2px solid #fff;
      `;

      // Mostrar cuando reciba focus
      link.addEventListener('focus', () => {
        skipLinksContainer.style.top = '0';
        skipLinksContainer.style.left = '0';
      });

      // Ocultar cuando pierda focus
      link.addEventListener('blur', () => {
        skipLinksContainer.style.top = '-9999px';
        skipLinksContainer.style.left = '-9999px';
      });

      // Manejar click
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.jumpToElement(target);
      });

      skipLinksContainer.appendChild(link);
    });

    document.body.insertBefore(skipLinksContainer, document.body.firstChild);
  }

  /**
   * Salta a un elemento y le da focus
   */
  jumpToElement(targetId) {
    let element = document.getElementById(targetId);

    if (!element) {
      // Si no existe, buscar patrones alternativos
      if (targetId === 'sidebar') {
        element = document.querySelector('[role="navigation"], .sidebar, nav');
      } else if (targetId === 'contentArea') {
        element = document.querySelector('main, [role="main"], .content, .container');
      } else if (targetId === 'primary-action') {
        element = document.querySelector('button[aria-label*="gregar"], button[aria-label*="uevo"], .btn-primary');
      }
    }

    if (element) {
      // Asegurar que sea focusable
      if (!element.hasAttribute('tabindex')) {
        element.setAttribute('tabindex', '-1');
      }

      // Scroll suave al elemento
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Dar focus después de un pequeño delay
      setTimeout(() => {
        element.focus();
        element.classList.add('focus-highlight');
        setTimeout(() => {
          element.classList.remove('focus-highlight');
        }, 2000);
      }, 300);
    }
  }

  /**
   * Cierra un modal y recupera el focus
   */
  closeModalAndRecover(modal) {
    const closeBtn = modal.querySelector('[aria-label*="Cerrar"], button:last-of-type, .close-modal');

    if (closeBtn) {
      closeBtn.click();
    } else {
      modal.classList.add('hidden');
      modal.style.display = 'none';
    }

    // Recuperar focus después de cerrar
    setTimeout(() => {
      this.recoverFocus();
    }, 100);
  }

  /**
   * Recupera el focus de forma inteligente
   */
  recoverFocus() {
    // Prioridad 1: Elemento que abrió el modal
    if (this.lastFocusedBeforeModal) {
      try {
        this.lastFocusedBeforeModal.focus();
        return;
      } catch (e) {
        // Element might be detached
      }
    }

    // Prioridad 2: Último elemento en focus stack
    while (this.focusStack.length > 0) {
      const element = this.focusStack.pop();
      if (document.contains(element)) {
        try {
          element.focus();
          return;
        } catch (e) {
          // Element might not be focusable
        }
      }
    }

    // Prioridad 3: Botón primario (agregar/nuevo)
    const primaryBtn = document.querySelector(
      'button[aria-label*="gregar"], button[aria-label*="uevo"], .btn-primary, button.primary'
    );
    if (primaryBtn) {
      primaryBtn.focus();
      return;
    }

    // Prioridad 4: Área de contenido
    const contentArea = document.getElementById('contentArea') || document.querySelector('main, [role="main"]');
    if (contentArea) {
      contentArea.setAttribute('tabindex', '-1');
      contentArea.focus();
      return;
    }

    // Prioridad 5: Sidebar/navegación
    const nav = document.querySelector('[role="navigation"], .sidebar, nav');
    if (nav) {
      nav.setAttribute('tabindex', '-1');
      nav.focus();
      return;
    }

    // Prioridad 6: Primer elemento focusable
    const firstFocusable = document.querySelector(
      'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (firstFocusable) {
      firstFocusable.focus();
    }
  }

  /**
   * Vigila la pérdida de focus
   */
  watchForFocusLoss() {
    let focusCheckInterval;

    document.addEventListener('focusin', () => {
      clearInterval(focusCheckInterval);
    });

    document.addEventListener('focusout', () => {
      focusCheckInterval = setInterval(() => {
        if (document.activeElement === document.body || document.activeElement === document) {
          this.recoverFocus();
          clearInterval(focusCheckInterval);
        }
      }, 500);
    });
  }

  /**
   * Configura atajos de teclado globales
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Alt + N: Ir a navegación
      if (e.altKey && e.key === 'n') {
        e.preventDefault();
        this.jumpToElement('sidebar');
      }

      // Alt + C: Ir a contenido
      if (e.altKey && e.key === 'c') {
        e.preventDefault();
        this.jumpToElement('contentArea');
      }

      // Alt + A: Ir a acción principal
      if (e.altKey && e.key === 'a') {
        e.preventDefault();
        this.jumpToElement('primary-action');
      }

      // Alt + H: Ayuda
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        this.showKeyboardHelp();
      }
    });
  }

  /**
   * Muestra ayuda de atajos de teclado
   */
  showKeyboardHelp() {
    const helpText = `
ATAJOS DE TECLADO:
━━━━━━━━━━━━━━━━━━━━━
Alt + N → Menú de navegación
Alt + C → Contenido principal
Alt + A → Botón principal
Alt + H → Esta ayuda
Escape  → Cerrar modal
Tab     → Navegar siguiente
Shift+Tab → Navegar anterior
    `.trim();

    alert(helpText);
  }

  /**
   * Llamada cuando cambia la ruta
   */
  onRouteChange() {
    // Limpiar stack de focus
    this.focusStack = [];

    // Permitir que el DOM se actualice
    setTimeout(() => {
      // Intentar dar focus al área principal
      const contentArea = document.getElementById('contentArea');
      if (contentArea) {
        contentArea.setAttribute('tabindex', '-1');
      }

      // Recrear skip links si es necesario
      if (!document.getElementById('skip-links')) {
        this.setupSkipLinks();
      }

      // Anunciar cambio para lectores de pantalla
      this.announce('Página cargada');
    }, 100);
  }

  /**
   * Anuncia un mensaje a lectores de pantalla
   */
  announce(message) {
    let liveRegion = document.getElementById('aria-live-region');

    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.id = 'aria-live-region';
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.style.cssText = `
        position: absolute;
        left: -9999px;
        width: 1px;
        height: 1px;
        overflow: hidden;
      `;
      document.body.appendChild(liveRegion);
    }

    liveRegion.textContent = message;
  }

  /**
   * Registra un modal cuando se abre
   */
  registerModalOpen(modal) {
    this.currentModal = modal;
    this.lastFocusedBeforeModal = document.activeElement;

    // Asegurar que el modal tenga las propiedades correctas
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    // Dar focus al primer elemento focusable en el modal
    setTimeout(() => {
      const firstFocusable = modal.querySelector(
        'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }, 100);

    this.announce('Modal abierto');
  }

  /**
   * Registra cuando un modal se cierra
   */
  registerModalClose() {
    this.currentModal = null;
    this.announce('Modal cerrado');
    this.recoverFocus();
  }
}

// Crear instancia global
export const focusManager = new FocusManager();
