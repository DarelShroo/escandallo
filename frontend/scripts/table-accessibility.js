/**
 * Mejoras de accesibilidad para tablas
 * Proporciona navegación por teclado y ARIA labels para tablas
 */

import { accessibilityManager } from './accessibility.js';

export class TableAccessibility {
  constructor(table) {
    this.table = table;
    this.init();
  }

  init() {
    this.setupTableStructure();
    this.setupRowNavigation();
    this.setupCellAccessibility();
  }

  /**
   * Configura la estructura ARIA de la tabla
   */
  setupTableStructure() {
    this.table.setAttribute('role', 'table');

    // Buscar thead, tbody, tfoot
    let thead = this.table.querySelector('thead');
    if (thead) {
      thead.setAttribute('role', 'rowgroup');
    }

    let tbody = this.table.querySelector('tbody');
    if (tbody) {
      tbody.setAttribute('role', 'rowgroup');
    }

    let tfoot = this.table.querySelector('tfoot');
    if (tfoot) {
      tfoot.setAttribute('role', 'rowgroup');
    }

    // Buscar caption
    let caption = this.table.querySelector('caption');
    if (!caption) {
      const tableLabel = this.table.getAttribute('aria-label');
      const title = this.table.previousElementSibling;
      if (title && (title.tagName.startsWith('H') || title.classList.contains('table-title'))) {
        const titleId = accessibilityManager.generateId(title);
        this.table.setAttribute('aria-labelledby', titleId);
      }
    }

    // Configurar rol del table container
    if (this.table.parentElement && !this.table.parentElement.hasAttribute('role')) {
      this.table.parentElement.setAttribute('role', 'region');
      this.table.parentElement.setAttribute('aria-label', 'Tabla de datos');
    }
  }

  /**
   * Configura navegación por filas
   */
  setupRowNavigation() {
    const rows = this.table.querySelectorAll('tbody tr');
    rows.forEach((row, rowIndex) => {
      row.setAttribute('role', 'row');

      const cells = row.querySelectorAll('td, th');
      cells.forEach((cell, cellIndex) => {
        cell.setAttribute('role', cell.tagName === 'TH' ? 'columnheader' : 'cell');

        // Hacer celdas con botones/enlaces focusables
        const interactive = cell.querySelector('button, a, input');
        if (!interactive) {
          cell.setAttribute('tabindex', '-1');
        }
      });

      // Agregar listener para navegación
      row.addEventListener('keydown', (e) => this.handleRowKeydown(e, row, rows));
    });

    // Hacer primera celda editable tab-accesible
    if (rows.length > 0) {
      const firstCell = rows[0].querySelector('td, th');
      if (firstCell && !firstCell.querySelector('button, a, input')) {
        firstCell.setAttribute('tabindex', '0');
      }
    }
  }

  /**
   * Maneja eventos de teclado en filas
   */
  handleRowKeydown(e, row, allRows) {
    const rowIndex = Array.from(allRows).indexOf(row);
    const cells = row.querySelectorAll('td, th');

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        const nextRow = allRows[rowIndex + 1];
        if (nextRow) {
          const nextCell = nextRow.querySelector('td, th');
          if (nextCell) {
            nextCell.focus();
            accessibilityManager.announce(`Fila ${rowIndex + 2} de ${allRows.length}`);
          }
        }
        break;

      case 'ArrowUp':
        e.preventDefault();
        const prevRow = allRows[rowIndex - 1];
        if (prevRow) {
          const prevCell = prevRow.querySelector('td, th');
          if (prevCell) {
            prevCell.focus();
            accessibilityManager.announce(`Fila ${rowIndex} de ${allRows.length}`);
          }
        }
        break;

      case 'Home':
        e.preventDefault();
        if (cells.length > 0) {
          cells[0].focus();
        }
        break;

      case 'End':
        e.preventDefault();
        if (cells.length > 0) {
          cells[cells.length - 1].focus();
        }
        break;

      case 'ArrowRight':
        e.preventDefault();
        this.moveFocusInRow(row, 1);
        break;

      case 'ArrowLeft':
        e.preventDefault();
        this.moveFocusInRow(row, -1);
        break;
    }
  }

  /**
   * Mueve el foco dentro de una fila
   */
  moveFocusInRow(row, direction) {
    const cells = row.querySelectorAll('td, th');
    const currentCell = document.activeElement;
    const currentIndex = Array.from(cells).indexOf(currentCell);

    const newIndex = currentIndex + direction;
    if (newIndex >= 0 && newIndex < cells.length) {
      cells[newIndex].focus();
    }
  }

  /**
   * Configura accesibilidad de celdas individuales
   */
  setupCellAccessibility() {
    // Headers
    const headers = this.table.querySelectorAll('thead th');
    headers.forEach((th, index) => {
      if (!th.textContent.trim()) {
        // Header vacío (probablemente para checkboxes)
        th.setAttribute('aria-label', `Selector ${index}`);
      }
    });

    // Celdas con acciones
    const actionCells = this.table.querySelectorAll('td');
    actionCells.forEach((td) => {
      const buttons = td.querySelectorAll('button');
      const links = td.querySelectorAll('a');

      if (buttons.length > 0 || links.length > 0) {
        td.setAttribute('role', 'cell');
        td.classList.add('action-cell');

        // Configurar accesibilidad de botones
        buttons.forEach((btn) => {
          if (!btn.hasAttribute('aria-label')) {
            const text = btn.textContent.trim();
            btn.setAttribute('aria-label', text || 'Acción');
          }
        });
      }
    });

    // Celdas editables
    const editableCells = this.table.querySelectorAll('td[contenteditable="true"]');
    editableCells.forEach((cell) => {
      cell.setAttribute('role', 'textbox');
      cell.setAttribute('aria-multiline', 'false');
      cell.setAttribute('tabindex', '0');

      if (!cell.hasAttribute('aria-label')) {
        const header = this.getColumnHeader(cell);
        if (header) {
          cell.setAttribute('aria-label', `Editar ${header.textContent.trim()}`);
        }
      }

      // Soporte para Escape
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          cell.blur();
        }
      });
    });
  }

  /**
   * Obtiene el header de columna para una celda
   */
  getColumnHeader(cell) {
    const row = cell.closest('tr');
    const cellIndex = Array.from(row.querySelectorAll('td, th')).indexOf(cell);

    const headers = this.table.querySelectorAll('thead th');
    if (cellIndex >= 0 && cellIndex < headers.length) {
      return headers[cellIndex];
    }

    return null;
  }

  /**
   * Agrega resumen de tabla
   */
  addSummary(summary) {
    let summaryEl = this.table.querySelector('caption');
    if (!summaryEl) {
      summaryEl = document.createElement('caption');
      this.table.insertBefore(summaryEl, this.table.firstChild);
    }
    summaryEl.textContent = summary;
  }

  /**
   * Agrega atajos de teclado
   */
  addKeyboardShortcuts() {
    const rows = this.table.querySelectorAll('tbody tr');

    rows.forEach((row) => {
      row.addEventListener('keydown', (e) => {
        // Ctrl+E para editar fila
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
          e.preventDefault();
          const editBtn = row.querySelector('[data-action="edit"]');
          if (editBtn) {
            editBtn.click();
          }
        }

        // Ctrl+D para eliminar fila
        if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
          e.preventDefault();
          const deleteBtn = row.querySelector('[data-action="delete"]');
          if (deleteBtn) {
            deleteBtn.click();
          }
        }
      });
    });
  }

  /**
   * Configura paginación accesible
   */
  makePaginationAccessible() {
    const pagination = this.table.closest('[role="region"]')?.querySelector('.pagination') ||
                      document.querySelector('.pagination');

    if (!pagination) return;

    pagination.setAttribute('role', 'navigation');
    pagination.setAttribute('aria-label', 'Paginación de tabla');

    const links = pagination.querySelectorAll('a, button');
    links.forEach((link) => {
      if (!link.hasAttribute('aria-label')) {
        const text = link.textContent.trim();
        if (text === '←' || text === 'Anterior') {
          link.setAttribute('aria-label', 'Página anterior');
        } else if (text === '→' || text === 'Siguiente') {
          link.setAttribute('aria-label', 'Página siguiente');
        } else {
          link.setAttribute('aria-label', `Página ${text}`);
        }
      }
    });
  }
}

/**
 * Inicializa tablas en la página
 */
export function initializeAccessibleTables() {
  const tables = document.querySelectorAll('table:not([data-a11y-table-initialized])');
  tables.forEach((table) => {
    const tableA11y = new TableAccessibility(table);
    tableA11y.addKeyboardShortcuts();
    tableA11y.makePaginationAccessible();
    table.setAttribute('data-a11y-table-initialized', 'true');
  });
}
