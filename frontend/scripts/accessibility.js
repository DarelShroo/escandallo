/**
 * ACCESSIBILITY MANAGER - SIMPLIFICADO Y SIN CONFLICTOS v2.0
 * Sistema único y coherente para navegación por teclado
 */

export class AccessibilityManager {
  constructor() {
    this.focusTrapStack = [];
    this.previouslyFocusedElement = null;
    this.initialized = false;
    this.init();
  }

  init() {
    if (this.initialized) {
      console.warn('⚠️  AccessibilityManager ya fue inicializado');
      return;
    }

    // UN ÚNICO listener para Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.handleEscapeKey();
      }
      // Atajo para ir al sidebar: Ctrl+Alt+N o Alt+N
      if ((e.ctrlKey || e.metaKey) && e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        this.focusOnSidebar();
      } else if (e.altKey && e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        this.focusOnSidebar();
      }
    });

    // Configurar ARIA live region una sola vez
    this.setupAriaLiveRegion();

    // Inicializar elementos interactivos
    this.initializeInteractiveElements();

    this.initialized = true;
    console.log('✓ AccessibilityManager v2.0 inicializado (sin conflictos)');
  }

  /**
   * Manejo de Escape key - ÚNICO
   */
  handleEscapeKey() {
    // Cerrar modal si hay uno visible
    const openModal = document.querySelector(
      '[role="dialog"]:not(.hidden):not([style*="display: none"]), ' +
      '.modal:not(.hidden):not([style*="display: none"])'
    );

    if (openModal) {
      // Buscar botón de cerrar
      const closeBtn = openModal.querySelector(
        '.close-modal, [aria-label*="Cerrar"], .cerrar, button:last-of-type'
      );

      if (closeBtn) {
        closeBtn.click();
      } else {
        // Si no hay botón, cerrar directamente
        openModal.classList.add('hidden');
        openModal.style.display = 'none';
      }

      // Desactivar focus trap
      this.deactivateFocusTrap(openModal);
    }
  }

  /**
   * Enfoca el primer item del sidebar
   */
  focusOnSidebar() {
    const sidebarLink = document.querySelector('.sidebar ul li a[data-target]');
    if (sidebarLink) {
      sidebarLink.focus();
      this.announce('Navegación por menú activada. Usa flechas arriba/abajo para navegar, Enter para activar');
    }
  }


  /**
   * Crea región live ARIA para anuncios
   */
  setupAriaLiveRegion() {
    let liveRegion = document.querySelector('[aria-live="polite"]');
    if (!liveRegion) {
      liveRegion = document.createElement('div');
      liveRegion.setAttribute('aria-live', 'polite');
      liveRegion.setAttribute('aria-atomic', 'true');
      liveRegion.id = 'accessibility-announcements';
      liveRegion.style.position = 'absolute';
      liveRegion.style.top = '-9999px';
      liveRegion.style.left = '-9999px';
      document.body.appendChild(liveRegion);
    }
    this.liveRegion = liveRegion;
  }

  /**
   * Anuncia mensajes a usuarios de lectores de pantalla
   */
  announce(message, assertive = false) {
    if (this.liveRegion) {
      this.liveRegion.setAttribute('aria-live', assertive ? 'assertive' : 'polite');
      this.liveRegion.textContent = message;
      setTimeout(() => {
        this.liveRegion.textContent = '';
      }, 3000);
    }
  }

  /**
   * Inicializa elementos interactivos - SIMPLE
   */
  initializeInteractiveElements() {
    // Asegurar que botones tengan type attribute
    document.querySelectorAll('button:not([type])').forEach((btn) => {
      btn.setAttribute('type', 'button');
    });

    // Hacer focusable los elementos con role="button"
    document.querySelectorAll('[role="button"]:not(button):not(a)').forEach((el) => {
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
      }
    });

    // Hacer focusable los elementos con role="link"
    document.querySelectorAll('[role="link"]:not(a)').forEach((el) => {
      if (!el.hasAttribute('tabindex')) {
        el.setAttribute('tabindex', '0');
      }
    });
  }

  /**
   * Obtiene elementos focusables dentro de un contenedor
   */
  getFocusableElements(container = document) {
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'textarea:not([disabled])',
      'input[type="text"]:not([disabled])',
      'input[type="radio"]:not([disabled])',
      'input[type="checkbox"]:not([disabled])',
      'input[type="password"]:not([disabled])',
      'input[type="email"]:not([disabled])',
      'input[type="number"]:not([disabled])',
      'input[type="date"]:not([disabled])',
      'input[type="time"]:not([disabled])',
      'select:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(',');
    
    return Array.from(container.querySelectorAll(selector)).filter(el => {
      // Excluir elementos ocultos
      return el.offsetParent !== null || el.offsetHeight > 0 || el.offsetWidth > 0;
    });
  }

  /**
   * Activa focus trap para modal (mantiene focus dentro)
   */
  activateFocusTrap(element) {
    if (!element) return;
    
    // Obtener elementos focusables
    const focusableElements = this.getFocusableElements(element);
    if (focusableElements.length === 0) return;

    // Guardar elemento previamente enfocado
    this.previouslyFocusedElement = document.activeElement;

    // Crear configuración del trap
    const trap = {
      element,
      focusableElements,
      onKeyDown: (e) => this.handleFocusTrapKeydown(e, trap)
    };

    this.focusTrapStack.push(trap);
    element.addEventListener('keydown', trap.onKeyDown);
    
    // Enfocar con un pequeño retardo para asegurar visibilidad y renderizado completo
    setTimeout(() => {
        // Re-consultar elementos por si el DOM cambió o la visibilidad afectó la consulta inicial
        const currentFocusable = this.getFocusableElements(element);
        if (currentFocusable.length === 0) return;

        // Prioridad 1: Elemento con autofocus
        const autoFocus = element.querySelector('[autofocus]');
        if (autoFocus && this.isVisible(autoFocus)) {
          autoFocus.focus();
          return;
        } 
        
        // Prioridad 2: Primer input/textarea/select/button (excluyendo cerrar si hay otros inputs)
        // Esto es para que el usuario vaya directo a la acción
        const firstInput = element.querySelector('input:not([type="hidden"]), select, textarea, button:not(.close-modal):not(.cerrar)');
        if (firstInput && this.isVisible(firstInput)) {
            firstInput.focus();
            return;
        } 
        
        // Prioridad 3: El primer elemento focusable absoluto (puede ser el botón cerrar)
        if (currentFocusable[0]) {
          currentFocusable[0].focus();
        }
    }, 50);
  }

  /**
   * Helper para verificar visibilidad real
   */
  isVisible(el) {
      return el.offsetWidth > 0 && el.offsetHeight > 0 && window.getComputedStyle(el).visibility !== 'hidden';
  }

  /**
   * Habilita navegación horizontal (flechas izq/der) para un grupo de elementos
   * @param {HTMLElement} container - Contenedor de los elementos
   * @param {string} selector - Selector de los elementos interactivos (ej: 'button')
   */
  enableHorizontalKeyNavigation(container, selector = 'button, a') {
      if (!container) return;
      
      const elements = Array.from(container.querySelectorAll(selector));
      
      elements.forEach((el, index) => {
          el.addEventListener('keydown', (e) => {
              const currentElements = Array.from(container.querySelectorAll(selector)); // Re-query por si cambio DOM
              const idx = currentElements.indexOf(e.target);
              
              if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  const nextIndex = (idx + 1) % currentElements.length;
                  currentElements[nextIndex].focus();
              } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  const prevIndex = (idx - 1 + currentElements.length) % currentElements.length;
                  currentElements[prevIndex].focus();
              }
          });
      });
  }

  /**
   * Habilita navegación direccional completa (arriba/abajo/izq/der) en modales
   */
  enableDirectionalNavigation(container) {
    if (!container) return;

    // Selector exhaustivo de elementos interactivos
    const selector = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    // Función para manejar la navegación
    const handleKeyNavigation = (e) => {
        // Solo procesar teclas de flecha
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            return;
        }

        const elements = Array.from(container.querySelectorAll(selector))
           .filter(el => el.offsetWidth > 0 && el.offsetHeight > 0 && window.getComputedStyle(el).visibility !== 'hidden'); // Solo elementos visibles

        const index = elements.indexOf(document.activeElement);
        if (index === -1) return;

        e.preventDefault(); // Prevenir scroll

        let nextIndex;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            nextIndex = (index + 1) % elements.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            nextIndex = (index - 1 + elements.length) % elements.length;
        }

        if (nextIndex >= 0 && elements[nextIndex]) {
            elements[nextIndex].focus();
        }
    };

    // Guardar referencia para poder remover si es necesario
    container._directionalNavHandler = handleKeyNavigation;
    
    // Agregar listener al contenedor (delegación)
    container.addEventListener('keydown', handleKeyNavigation);

    // ENHANCEMENT: Focus the first element immediately with retries for robustness
    let attempts = 0;
    const tryFocus = () => {
        const initialElements = Array.from(container.querySelectorAll(selector))
           .filter(el => el.offsetWidth > 0 && el.offsetHeight > 0 && window.getComputedStyle(el).visibility !== 'hidden');
        
        if (initialElements.length > 0) {
            initialElements[0].focus();
        } else if (attempts < 3) {
            attempts++;
            setTimeout(tryFocus, 100); // Retry every 100ms
        }
    };
    
    // Attempt focus immediately and subsequently
    tryFocus();
  }

  /**
   * Desactiva focus trap
   */
  deactivateFocusTrap(element) {
    const trapIndex = this.focusTrapStack.findIndex((t) => t.element === element);
    if (trapIndex === -1) return;

    const trap = this.focusTrapStack[trapIndex];
    element.removeEventListener('keydown', trap.onKeyDown);
    this.focusTrapStack.splice(trapIndex, 1);

    // Restaura el focus al elemento anterior
    if (this.previouslyFocusedElement && document.body.contains(this.previouslyFocusedElement)) {
      this.previouslyFocusedElement.focus();
    } else {
        // Fallback: enfocar main o body si el elemento original desapareció
        const fallback = document.querySelector('main') || document.body;
        if (fallback) {
             if (!fallback.hasAttribute('tabindex')) fallback.setAttribute('tabindex', '-1');
             fallback.focus();
        }
    }
  }

  /**
   * Maneja Tab/Shift+Tab en focus trap
   */
  handleFocusTrapKeydown(e, trap) {
    const focusableElements = this.getFocusableElements(trap.element); // Re-query dinámico
    trap.focusableElements = focusableElements; // Actualizar ref
    
    if (e.key === 'Tab') {
      const currentIndex = focusableElements.indexOf(document.activeElement);

      if (e.shiftKey) {
        if (currentIndex <= 0 || currentIndex === -1) {
          e.preventDefault();
          focusableElements[focusableElements.length - 1].focus();
        }
      } else {
        if (currentIndex === focusableElements.length - 1 || currentIndex === -1) {
          e.preventDefault();
          focusableElements[0].focus();
        }
      }
    }
  }

  /**
   * Muestra ayuda de accesibilidad
   */
  showAccessibilityHelp() {
    const helpModal = document.getElementById('accessibility-help-modal');
    if (helpModal) {
      helpModal.style.display = 'block';
      this.activateFocusTrap(helpModal);
    } else {
      alert(
        'Atajos de teclado:\n\n' +
        'Tab/Shift+Tab: Navegar entre elementos\n' +
        'Enter/Espacio: Activar botones y enlaces\n' +
        'Escape: Cerrar modales\n' +
        'Alt+H: Ir al contenido principal\n' +
        'Ctrl+/: Mostrar esta ayuda'
      );
    }
  }

  /**
   * Mejora de navegación por teclado en tablas
   */
  makeTableAccessible(table) {
    table.setAttribute('role', 'table');
    const rows = table.querySelectorAll('tbody tr');
    rows.forEach((row, index) => {
      row.setAttribute('role', 'row');
      const cells = row.querySelectorAll('td, th');
      cells.forEach((cell) => {
        if (!cell.hasAttribute('role')) {
          cell.setAttribute('role', 'cell');
        }
      });
    });
  }

  /**
   * Mejora de navegación en menús - SIMPLE
   */
  makeMenuAccessible(menu) {
    menu.setAttribute('role', 'menu');
    const items = menu.querySelectorAll('li, [role="menuitem"]');
    items.forEach((item, index) => {
      item.setAttribute('role', 'menuitem');
      if (!item.hasAttribute('tabindex')) {
        item.setAttribute('tabindex', index === 0 ? '0' : '-1');
      }
    });
    // NO agregar listeners aquí - causa conflictos
  }

  /**
   * Mejora de navegación en diálogos/formularios
   */
  makeDialogAccessible(dialog) {
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const title = dialog.querySelector('h1, h2, h3, [aria-label]');
    if (title) {
      dialog.setAttribute('aria-labelledby', title.id || this.generateId(title));
    }

    const closeBtn = dialog.querySelector('.cerrar, [aria-label="Cerrar"], .close-btn');
    if (closeBtn && !closeBtn.hasAttribute('aria-label')) {
      closeBtn.setAttribute('aria-label', 'Cerrar diálogo');
    }
  }

  /**
   * Mejora de formularios - SIMPLE
   */
  makeFormAccessible(form) {
    const inputs = form.querySelectorAll('input, textarea, select');
    inputs.forEach((input) => {
      const label = form.querySelector(`label[for="${input.id}"]`);
      if (!label && !input.getAttribute('aria-label')) {
        const placeholder = input.getAttribute('placeholder');
        if (placeholder) {
          input.setAttribute('aria-label', placeholder);
        }
      }
    });
  }

  /**
   * Genera IDs únicos
   */
  generateId(element) {
    if (element.id) return element.id;
    const id = `id-${Math.random().toString(36).substr(2, 9)}`;
    element.id = id;
    return id;
  }
}

// Exporta una instancia singleton
export const accessibilityManager = new AccessibilityManager();
