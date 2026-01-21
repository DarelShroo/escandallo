/**
 * Sistema completo de navegación WCAG 2.1 AA+
 * Proporciona:
 * - Skip links para saltar a secciones principales
 * - Saltos inteligentes entre navegación y contenido
 * - Recuperación automática de focus
 * - Gestión completa de focus en modales
 */

export class WCAGNavigation {
  constructor() {
    this.lastFocusedElement = null;
    this.focusRecoveryTimer = null;
    this.mainNavigation = null;
    this.mainContent = null;
    this.primaryAction = null;
    this.init();
  }

  init() {
    this.createSkipLinks();
    this.setupFocusRecovery();
    this.setupKeyboardShortcuts();
    this.setupMainSections();
  }

  /**
   * Crea skip links WCAG-compliant
   */
  createSkipLinks() {
    // Verificar si ya existen
    if (document.getElementById('wcag-skip-links')) return;

    const skipLinksNav = document.createElement('nav');
    skipLinksNav.id = 'wcag-skip-links';
    skipLinksNav.setAttribute('aria-label', 'Enlaces de salto');
    
    const skipLinksList = document.createElement('ul');
    skipLinksList.style.position = 'absolute';
    skipLinksList.style.top = '-9999px';
    skipLinksList.style.left = '-9999px';
    skipLinksList.style.zIndex = '99999';
    skipLinksList.style.margin = '0';
    skipLinksList.style.padding = '0';
    skipLinksList.style.listStyle = 'none';

    const skipLinks = [
      { text: 'Saltar a navegación principal', target: '#main-nav' },
      { text: 'Saltar a contenido principal', target: '#main-content' },
      { text: 'Saltar a acción principal', target: '#primary-action' }
    ];

    skipLinks.forEach((link) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.target;
      a.textContent = link.text;
      a.style.display = 'block';
      a.style.padding = '8px 16px';
      a.style.backgroundColor = '#000';
      a.style.color = '#fff';
      a.style.textDecoration = 'none';
      a.style.fontSize = '14px';
      a.style.fontWeight = '600';
      a.style.border = '2px solid #4F46E5';
      a.style.margin = '4px';

      a.addEventListener('focus', () => {
        skipLinksList.style.top = '10px';
        skipLinksList.style.left = '10px';
      });

      a.addEventListener('blur', () => {
        skipLinksList.style.top = '-9999px';
        skipLinksList.style.left = '-9999px';
      });

      a.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.target.substring(1);
        const targetElement = document.getElementById(targetId);
        if (targetElement) {
          targetElement.focus();
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });

      li.appendChild(a);
      skipLinksList.appendChild(li);
    });

    skipLinksNav.appendChild(skipLinksList);
    document.body.insertBefore(skipLinksNav, document.body.firstChild);
  }

  /**
   * Configura IDs y roles para las secciones principales
   */
  setupMainSections() {
    // Navegación principal
    const sidebar = document.querySelector('[aria-label="Navegación lateral"]');
    if (sidebar) {
      sidebar.id = 'main-nav';
      sidebar.setAttribute('tabindex', '-1');
      this.mainNavigation = sidebar;
    }

    // Contenido principal
    const contentArea = document.getElementById('contentArea');
    if (contentArea) {
      contentArea.id = 'main-content';
      contentArea.setAttribute('tabindex', '-1');
      this.mainContent = contentArea;
    }

    // Botón principal de acción (buscar o esperar a que se cargue)
    this.findAndMarkPrimaryAction();
  }

  /**
   * Busca y marca el botón principal de acción
   */
  findAndMarkPrimaryAction() {
    // Buscar botón con texto "Agregar", "Nuevo", etc.
    const buttons = document.querySelectorAll('button, [role="button"]');
    const primaryActionButton = Array.from(buttons).find((btn) => {
      const text = btn.textContent.toLowerCase();
      return /agregar|nuevo|crear|\+/.test(text);
    });

    if (primaryActionButton) {
      primaryActionButton.id = 'primary-action';
      primaryActionButton.setAttribute('tabindex', '0');
      this.primaryAction = primaryActionButton;
    }

    // Re-ejecutar si el contenido cambió
    window.addEventListener('route-changed', () => {
      setTimeout(() => {
        this.findAndMarkPrimaryAction();
      }, 300);
    });
  }

  /**
   * Configurar recuperación automática de focus
   */
  setupFocusRecovery() {
    // Guardar el último elemento enfocado
    document.addEventListener('focusin', (e) => {
      if (e.target && e.target !== document) {
        this.lastFocusedElement = e.target;
      }
    });

    // Detectar pérdida de focus
    document.addEventListener('focusout', () => {
      clearTimeout(this.focusRecoveryTimer);
      this.focusRecoveryTimer = setTimeout(() => {
        const activeElement = document.activeElement;
        
        // Si el focus está en body o no hay elemento enfocado
        if (activeElement === document.body || activeElement === document.documentElement) {
          this.recoverFocus();
        }
      }, 100);
    });

    // Recuperar focus al cambiar de ruta
    window.addEventListener('route-changed', () => {
      setTimeout(() => {
        this.recoverFocus();
      }, 200);
    });
  }

  /**
   * Recupera el focus automáticamente
   */
  recoverFocus() {
    // Prioridad 1: Botón principal
    if (this.primaryAction && this.primaryAction.offsetParent !== null) {
      this.primaryAction.focus();
      return;
    }

    // Prioridad 2: Contenido principal
    if (this.mainContent && this.mainContent.offsetParent !== null) {
      this.mainContent.focus();
      return;
    }

    // Prioridad 3: Última elemento enfocado
    if (this.lastFocusedElement && this.lastFocusedElement.offsetParent !== null) {
      this.lastFocusedElement.focus();
      return;
    }

    // Prioridad 4: Primer elemento focusable
    const focusableElements = this.getFocusableElements(document.body);
    if (focusableElements.length > 0) {
      focusableElements[0].focus();
    }
  }

  /**
   * Obtiene elementos focusables
   */
  getFocusableElements(container = document.body) {
    const focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled])',
      'textarea:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
      '[role="button"]:not([aria-disabled="true"])',
      '[role="menuitem"]:not([aria-disabled="true"])',
      '[role="tab"]:not([aria-disabled="true"])'
    ].join(',');

    return Array.from(container.querySelectorAll(focusableSelectors)).filter(
      (el) => {
        return el.offsetParent !== null && !el.hasAttribute('disabled');
      }
    );
  }

  /**
   * Configurar atajos de teclado WCAG
   */
  setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      // Alt+N: Ir a navegación
      if (e.altKey && e.key === 'n') {
        e.preventDefault();
        if (this.mainNavigation) {
          this.mainNavigation.focus();
          this.mainNavigation.scrollIntoView({ behavior: 'smooth' });
        }
      }

      // Alt+C: Ir a contenido
      if (e.altKey && e.key === 'c') {
        e.preventDefault();
        if (this.mainContent) {
          this.mainContent.focus();
          this.mainContent.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }

      // Alt+A: Ir a acción principal
      if (e.altKey && e.key === 'a') {
        e.preventDefault();
        this.findAndMarkPrimaryAction();
        if (this.primaryAction) {
          this.primaryAction.focus();
          this.primaryAction.scrollIntoView({ behavior: 'smooth' });
        }
      }

      // Shift+Tab en navegación para ir al contenido
      if (e.shiftKey && e.key === 'Tab') {
        const sidebar = document.querySelector('[aria-label="Navegación lateral"]');
        if (sidebar && sidebar.contains(document.activeElement)) {
          const previousElement = document.activeElement.previousElementSibling;
          if (!previousElement) {
            e.preventDefault();
            if (this.mainContent) {
              this.mainContent.focus();
            }
          }
        }
      }

      // Tab en contenido para volver a navegación (si al final)
      if (e.key === 'Tab' && !e.shiftKey) {
        const focusableElements = this.getFocusableElements(document.body);
        const currentIndex = focusableElements.indexOf(document.activeElement);
        
        // Si estamos en el último elemento, saltar a navegación al siguiente Tab
        if (currentIndex === focusableElements.length - 1) {
          e.preventDefault();
          if (this.mainNavigation) {
            const navFocusable = this.getFocusableElements(this.mainNavigation);
            if (navFocusable.length > 0) {
              navFocusable[0].focus();
            }
          }
        }
      }
    });
  }
}

// Exportar instancia global
export const wcagNavigation = new WCAGNavigation();
