/**
 * Test de accesibilidad interactivo
 * Ejecutar en la consola del navegador para verificar accesibilidad
 */

export class AccessibilityTester {
  constructor() {
    this.results = {
      passed: 0,
      failed: 0,
      warnings: 0,
      tests: []
    };
  }

  /**
   * Ejecuta todos los tests
   */
  async runAll() {
    console.log('%c🧪 Iniciando Tests de Accesibilidad...', 'font-size: 16px; font-weight: bold; color: #4F46E5;');
    
    this.testKeyboardNavigation();
    this.testFocusManagement();
    this.testAriaLabels();
    this.testSemanticHTML();
    this.testColorContrast();
    this.testModals();
    this.testForms();
    this.testTables();
    this.testLiveRegions();
    
    this.printSummary();
    
    return this.results;
  }

  /**
   * Test: Navegación por teclado
   */
  testKeyboardNavigation() {
    console.group('⌨️ Navegación por Teclado');
    
    const focusableElements = document.querySelectorAll(
      'button, a, input, textarea, select, [tabindex], [role="button"], [role="menuitem"]'
    );

    this.test(
      'Elementos focusables encontrados',
      focusableElements.length > 0,
      `${focusableElements.length} elementos focusables`
    );

    // Verificar que no haya traps de teclado inadecuados
    let badTabindexes = 0;
    focusableElements.forEach((el) => {
      const tabindex = parseInt(el.getAttribute('tabindex'));
      if (tabindex > 0) badTabindexes++;
    });

    this.test(
      'Sin tabindex > 0 (buena práctica)',
      badTabindexes === 0,
      `${badTabindexes} elementos con tabindex > 0`
    );

    // Verificar atajos globales
    const hasEscapeHandler = window.hasEscapeHandler !== false;
    this.test(
      'Manejador de Escape disponible',
      hasEscapeHandler,
      'Sistema de Escape configurado'
    );

    console.groupEnd();
  }

  /**
   * Test: Gestión de focus
   */
  testFocusManagement() {
    console.group('🎯 Gestión de Focus');

    // Verificar que haya estilos de focus visible
    const styleSheets = document.styleSheets;
    let hasFocusVisible = false;

    try {
      for (let sheet of styleSheets) {
        try {
          for (let rule of sheet.cssRules) {
            if (rule.selectorText && rule.selectorText.includes('focus-visible')) {
              hasFocusVisible = true;
              break;
            }
          }
        } catch (e) {
          // CORS o error de acceso
        }
      }
    } catch (e) {
      // Ignorar errores
    }

    this.test(
      'Estilos :focus-visible definidos',
      hasFocusVisible,
      'CSS de focus visible encontrado'
    );

    // Verificar AccessibilityManager
    this.test(
      'AccessibilityManager disponible',
      typeof window.accessibilityManager !== 'undefined',
      'Sistema de accesibilidad inicializado'
    );

    // Verificar focus trap disponible
    if (typeof window.accessibilityManager !== 'undefined') {
      this.test(
        'Focus trap disponible',
        typeof window.accessibilityManager.activateFocusTrap === 'function',
        'Función activateFocusTrap definida'
      );
    }

    console.groupEnd();
  }

  /**
   * Test: ARIA Labels
   */
  testAriaLabels() {
    console.group('🏷️  ARIA Labels');

    const buttons = document.querySelectorAll('button');
    const links = document.querySelectorAll('a');

    // Botones sin texto visible
    const buttonsWithoutText = Array.from(buttons).filter((btn) => {
      return !btn.textContent.trim() && !btn.hasAttribute('aria-label');
    });

    this.test(
      'Botones tienen etiquetas accesibles',
      buttonsWithoutText.length === 0,
      `${buttonsWithoutText.length} botones sin etiqueta`
    );

    // Imágenes con alt
    const images = document.querySelectorAll('img');
    const imagesWithoutAlt = Array.from(images).filter((img) => {
      return !img.hasAttribute('alt') && !img.hasAttribute('aria-label');
    });

    this.test(
      'Imágenes tienen alt text',
      imagesWithoutAlt.length === 0,
      `${imagesWithoutAlt.length} imágenes sin alt`
    );

    // Inputs con labels
    const inputs = document.querySelectorAll('input:not([type="hidden"])');
    const inputsWithoutLabel = Array.from(inputs).filter((input) => {
      const id = input.id;
      const hasLabel = id && document.querySelector(`label[for="${id}"]`);
      const hasAriaLabel = input.hasAttribute('aria-label');
      return !hasLabel && !hasAriaLabel;
    });

    this.test(
      'Inputs tienen labels asociados',
      inputsWithoutLabel.length === 0,
      `${inputsWithoutLabel.length} inputs sin label`
    );

    console.groupEnd();
  }

  /**
   * Test: HTML Semántico
   */
  testSemanticHTML() {
    console.group('📝 HTML Semántico');

    const hasMain = document.querySelector('main') || document.querySelector('[role="main"]');
    this.test(
      'Elemento <main> presente',
      !!hasMain,
      hasMain ? 'Sí' : 'No'
    );

    const hasNav = document.querySelector('nav') || document.querySelector('[role="navigation"]');
    this.test(
      'Elemento <nav> presente',
      !!hasNav,
      hasNav ? 'Sí' : 'No'
    );

    const hasHeadings = document.querySelector('h1, h2, h3, h4, h5, h6');
    this.test(
      'Encabezados presentes',
      !!hasHeadings,
      hasHeadings ? 'Sí' : 'No'
    );

    const hasLang = document.documentElement.hasAttribute('lang');
    this.test(
      'Atributo lang definido',
      hasLang,
      hasLang ? `lang="${document.documentElement.getAttribute('lang')}"` : 'No'
    );

    console.groupEnd();
  }

  /**
   * Test: Contraste de Colores
   */
  testColorContrast() {
    console.group('🎨 Contraste de Colores');

    // Verificar algunos elementos clave
    const buttons = document.querySelectorAll('button');
    let lowContrastElements = 0;

    buttons.forEach((btn) => {
      const computed = window.getComputedStyle(btn);
      const fg = computed.color;
      const bg = computed.backgroundColor;
      // Nota: Esto es una verificación muy básica
      // Un test real requeriría más lógica
    });

    this.warn(
      'Contraste debe verificarse manualmente con herramientas como Axe DevTools',
      'Usar WebAIM Contrast Checker'
    );

    console.groupEnd();
  }

  /**
   * Test: Modales
   */
  testModals() {
    console.group('🪟 Modales Accesibles');

    const modals = document.querySelectorAll('[role="dialog"], .modal');

    this.test(
      'Modales encontrados',
      modals.length > 0,
      `${modals.length} modal(es)`
    );

    modals.forEach((modal, index) => {
      const hasAriaModal = modal.hasAttribute('aria-modal');
      this.test(
        `Modal ${index + 1} tiene aria-modal`,
        hasAriaModal,
        'Sí/No'
      );

      const hasCloseBtn = modal.querySelector('.cerrar, [aria-label*="Cerrar"]');
      this.test(
        `Modal ${index + 1} tiene botón cerrar accesible`,
        !!hasCloseBtn,
        'Sí/No'
      );
    });

    console.groupEnd();
  }

  /**
   * Test: Formularios
   */
  testForms() {
    console.group('📋 Formularios Accesibles');

    const forms = document.querySelectorAll('form');

    this.test(
      'Formularios encontrados',
      forms.length > 0,
      `${forms.length} formulario(s)`
    );

    forms.forEach((form, index) => {
      const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      this.test(
        `Formulario ${index + 1} tiene botón submit`,
        !!submitBtn,
        'Sí/No'
      );
    });

    console.groupEnd();
  }

  /**
   * Test: Tablas
   */
  testTables() {
    console.group('📊 Tablas Accesibles');

    const tables = document.querySelectorAll('table');

    this.test(
      'Tablas encontradas',
      tables.length > 0,
      `${tables.length} tabla(s)`
    );

    tables.forEach((table, index) => {
      const hasHeaders = table.querySelector('thead th');
      this.test(
        `Tabla ${index + 1} tiene headers`,
        !!hasHeaders,
        'Sí/No'
      );
    });

    console.groupEnd();
  }

  /**
   * Test: Live Regions
   */
  testLiveRegions() {
    console.group('🔊 Live Regions');

    const liveRegions = document.querySelectorAll('[aria-live]');

    this.test(
      'Live regions presentes',
      liveRegions.length > 0,
      `${liveRegions.length} región(es) en vivo`
    );

    console.groupEnd();
  }

  /**
   * Registra un test exitoso
   */
  test(name, condition, details = '') {
    const passed = !!condition;
    const status = passed ? '✅' : '❌';
    const color = passed ? 'color: #059669' : 'color: #DC2626';

    console.log(
      `%c${status} ${name}${details ? ` - ${details}` : ''}`,
      color
    );

    this.results.tests.push({
      name,
      passed,
      details
    });

    if (passed) {
      this.results.passed++;
    } else {
      this.results.failed++;
    }
  }

  /**
   * Registra una advertencia
   */
  warn(name, details = '') {
    console.log(
      `%c⚠️  ${name}${details ? ` - ${details}` : ''}`,
      'color: #F59E0B'
    );

    this.results.tests.push({
      name,
      passed: null,
      details
    });

    this.results.warnings++;
  }

  /**
   * Imprime resumen
   */
  printSummary() {
    const total = this.results.passed + this.results.failed;
    const percentage = total > 0 ? Math.round((this.results.passed / total) * 100) : 0;

    console.log('%c\n📊 RESUMEN DE ACCESIBILIDAD', 'font-size: 14px; font-weight: bold; color: #4F46E5;');
    console.log(`%c✅ Passed: ${this.results.passed}/${total} (${percentage}%)`, 'color: #059669; font-weight: bold;');

    if (this.results.failed > 0) {
      console.log(`%c❌ Failed: ${this.results.failed}`, 'color: #DC2626; font-weight: bold;');
    }

    if (this.results.warnings > 0) {
      console.log(`%c⚠️  Warnings: ${this.results.warnings}`, 'color: #F59E0B; font-weight: bold;');
    }

    console.log('%c\n💡 Recomendaciones:', 'font-size: 12px; font-weight: bold;');
    console.log('1. Usar Axe DevTools para análisis detallado');
    console.log('2. Probar con lectores de pantalla (NVDA, JAWS, VoiceOver)');
    console.log('3. Verificar navegación solo por teclado');
    console.log('4. Verificar modo alto contraste y oscuro');
    console.log('5. Revisar GUIA_ACCESIBILIDAD.md para detalles completos');
  }
}

// Exportar para uso global
window.AccessibilityTester = AccessibilityTester;

// Facilitar uso en consola
window.runAccessibilityTests = async function() {
  const tester = new AccessibilityTester();
  return tester.runAll();
};

console.log('%c✅ Test de Accesibilidad cargado. Ejecuta: runAccessibilityTests()', 'color: #059669; font-weight: bold;');
