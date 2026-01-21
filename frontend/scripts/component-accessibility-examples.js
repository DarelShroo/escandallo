/**
 * Ejemplo de integración de accesibilidad en componentes existentes
 * Este archivo muestra cómo adaptar componentes para máxima accesibilidad
 */

import { accessibilityManager } from './accessibility.js';
import { FormAccessibility } from './form-accessibility.js';
import { TableAccessibility } from './table-accessibility.js';

/**
 * EJEMPLO 1: Hacer un formulario de productos accesible
 */
export function makeProductFormAccessible() {
  const productForm = document.getElementById('productForm') || 
                      document.querySelector('form[data-form="product"]');
  
  if (productForm) {
    // Inicializar accesibilidad del formulario
    const formA11y = new FormAccessibility(productForm);
    
    // El formulario ahora tiene:
    // - Validación con ARIA
    // - Mensajes de error accesibles
    // - Navegación por teclado
    
    // Manejar envío
    productForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (formA11y.validate()) {
        const data = formA11y.getData();
        accessibilityManager.announce('Producto guardado exitosamente');
        // Procesar datos...
      } else {
        accessibilityManager.announce('Por favor corrija los errores');
        formA11y.focusFirstError();
      }
    });
  }
}

/**
 * EJEMPLO 2: Hacer una tabla de inventario accesible
 */
export function makeInventoryTableAccessible() {
  const table = document.querySelector('table[data-table="inventory"]');
  
  if (table) {
    const tableA11y = new TableAccessibility(table);
    
    // Agregar resumen
    tableA11y.addSummary(
      'Tabla de inventario con productos y cantidades disponibles. ' +
      'Use flechas para navegar. Ctrl+E para editar, Ctrl+D para eliminar.'
    );
    
    // Agregar atajos de teclado
    tableA11y.addKeyboardShortcuts();
    
    // Hacer paginación accesible
    tableA11y.makePaginationAccessible();
  }
}

/**
 * EJEMPLO 3: Modal con búsqueda accesible
 */
export function makeSearchModalAccessible() {
  const searchModal = document.getElementById('searchModal');
  
  if (searchModal) {
    // Configurar diálogo
    accessibilityManager.makeDialogAccessible(searchModal);
    
    // Buscar input
    const searchInput = searchModal.querySelector('input[type="search"]');
    if (searchInput) {
      searchInput.setAttribute('aria-label', 'Buscar productos');
      searchInput.setAttribute('aria-describedby', 'search-help');
      
      // Agregar ayuda
      if (!document.getElementById('search-help')) {
        const help = document.createElement('p');
        help.id = 'search-help';
        help.className = 'help-text';
        help.textContent = 'Ingrese nombre o código del producto';
        searchInput.parentElement.appendChild(help);
      }
      
      // Resultados en vivo
      searchInput.addEventListener('input', (e) => {
        const results = document.querySelector('[role="listbox"]');
        if (results) {
          accessibilityManager.announce(
            `${results.children.length} resultados encontrados`
          );
        }
      });
    }
  }
}

/**
 * EJEMPLO 4: Botones de acción accesibles
 */
export function makeActionButtonsAccessible() {
  // Botones de edición
  document.querySelectorAll('[data-action="edit"]').forEach((btn) => {
    if (!btn.hasAttribute('aria-label')) {
      const row = btn.closest('tr');
      const id = row?.querySelector('td:first-child')?.textContent;
      btn.setAttribute('aria-label', `Editar elemento ${id}`);
    }
  });
  
  // Botones de eliminación
  document.querySelectorAll('[data-action="delete"]').forEach((btn) => {
    if (!btn.hasAttribute('aria-label')) {
      btn.setAttribute('aria-label', 'Eliminar elemento');
    }
    
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      const { showConfirm } = await import('../components/confirm-modal.js');
      
      const confirmed = await showConfirm(
        'Confirmar eliminación',
        '¿Está seguro de que desea eliminar este elemento?'
      );
      
      if (confirmed) {
        // Proceder con eliminación
        accessibilityManager.announce('Elemento eliminado');
      }
    });
  });
  
  // Botones de descarga
  document.querySelectorAll('[data-action="download"]').forEach((btn) => {
    if (!btn.hasAttribute('aria-label')) {
      btn.setAttribute('aria-label', 'Descargar como PDF');
    }
  });
}

/**
 * EJEMPLO 5: Navegación con breadcrumb accesible
 */
export function makeBreadcrumbAccessible() {
  const breadcrumb = document.querySelector('nav[aria-label="Breadcrumb"]');
  
  if (breadcrumb) {
    breadcrumb.setAttribute('role', 'navigation');
    breadcrumb.setAttribute('aria-label', 'Navegación de rutas');
    
    const items = breadcrumb.querySelectorAll('li');
    items.forEach((item, index) => {
      const link = item.querySelector('a');
      if (link) {
        // Indicar página actual
        if (index === items.length - 1) {
          link.setAttribute('aria-current', 'page');
          link.addEventListener('click', (e) => e.preventDefault());
        }
      }
    });
  }
}

/**
 * EJEMPLO 6: Tabs accesibles
 */
export function makeTabsAccessible() {
  const tabList = document.querySelector('[role="tablist"]');
  
  if (!tabList) return;
  
  const tabs = tabList.querySelectorAll('[role="tab"]');
  const tabPanels = document.querySelectorAll('[role="tabpanel"]');
  
  tabs.forEach((tab, index) => {
    // Configurar ARIA
    tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    tab.setAttribute('tabindex', index === 0 ? '0' : '-1');
    
    const panelId = tab.getAttribute('aria-controls');
    if (panelId) {
      const panel = document.getElementById(panelId);
      if (panel) {
        panel.setAttribute('role', 'tabpanel');
        panel.setAttribute('aria-labelledby', tab.id || `tab-${index}`);
      }
    }
    
    // Navegación por teclado
    tab.addEventListener('keydown', (e) => {
      let targetTab = null;
      
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          targetTab = tabs[index + 1] || tabs[0];
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          targetTab = tabs[index - 1] || tabs[tabs.length - 1];
          break;
        case 'Home':
          e.preventDefault();
          targetTab = tabs[0];
          break;
        case 'End':
          e.preventDefault();
          targetTab = tabs[tabs.length - 1];
          break;
      }
      
      if (targetTab) {
        targetTab.focus();
        targetTab.click();
      }
    });
    
    // Manejar cambio de tab
    tab.addEventListener('click', () => {
      // Desactivar todos
      tabs.forEach((t) => {
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      tabPanels.forEach((p) => p.style.display = 'none');
      
      // Activar seleccionado
      tab.setAttribute('aria-selected', 'true');
      tab.setAttribute('tabindex', '0');
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) {
        panel.style.display = 'block';
      }
    });
  });
}

/**
 * EJEMPLO 7: Notificaciones accesibles
 */
export function makeNotificationAccessible(notification) {
  notification.setAttribute('role', 'alert');
  notification.setAttribute('aria-live', 'assertive');
  notification.setAttribute('aria-atomic', 'true');
  
  // Anunciar cuando aparece
  const message = notification.textContent.trim();
  accessibilityManager.announce(message);
  
  // Auto-desaparecer después de 5 segundos
  setTimeout(() => {
    notification.remove();
  }, 5000);
}

/**
 * EJEMPLO 8: Select/Dropdown accesible
 */
export function makeSelectAccessible(select) {
  // El select nativo ya es accesible
  // Pero si usas un dropdown personalizado:
  
  const customSelect = select.closest('.custom-select');
  if (!customSelect) return;
  
  customSelect.setAttribute('role', 'combobox');
  customSelect.setAttribute('aria-expanded', 'false');
  
  const button = customSelect.querySelector('button');
  if (button) {
    button.setAttribute('aria-haspopup', 'listbox');
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', !expanded);
    });
  }
  
  const options = customSelect.querySelectorAll('[role="option"]');
  options.forEach((option) => {
    option.setAttribute('tabindex', '-1');
    option.addEventListener('click', () => {
      options.forEach((o) => o.setAttribute('aria-selected', 'false'));
      option.setAttribute('aria-selected', 'true');
      button?.setAttribute('aria-expanded', 'false');
    });
  });
}

/**
 * EJEMPLO 9: Carrusel/Slider accesible
 */
export function makeCarouselAccessible() {
  const carousel = document.querySelector('[role="region"]') || 
                   document.querySelector('.carousel');
  
  if (!carousel) return;
  
  carousel.setAttribute('role', 'region');
  carousel.setAttribute('aria-label', 'Carrusel de imágenes');
  
  const prevBtn = carousel.querySelector('[aria-label*="anterior"], .prev');
  const nextBtn = carousel.querySelector('[aria-label*="siguiente"], .next');
  
  if (prevBtn) {
    prevBtn.setAttribute('aria-label', 'Imagen anterior');
  }
  if (nextBtn) {
    nextBtn.setAttribute('aria-label', 'Imagen siguiente');
  }
  
  // Permitir navegación por teclado
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      prevBtn?.click();
    } else if (e.key === 'ArrowRight') {
      nextBtn?.click();
    }
  });
}

/**
 * EJEMPLO 10: Inicializar todo de una vez
 */
export function initializeAllAccessibility() {
  console.log('Inicializando accesibilidad de componentes...');
  
  makeProductFormAccessible();
  makeInventoryTableAccessible();
  makeSearchModalAccessible();
  makeActionButtonsAccessible();
  makeBreadcrumbAccessible();
  makeTabsAccessible();
  makeSelectAccessible(document.querySelector('select'));
  makeCarouselAccessible();
  
  console.log('✅ Accesibilidad de componentes inicializada');
}

// Exportar para uso global
window.initializeAllAccessibility = initializeAllAccessibility;
