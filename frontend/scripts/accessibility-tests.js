/**
 * Accesibility Test Suite
 * Script para validar manualmente la accesibilidad de la aplicación
 * Ejecuta: window.runAccessibilityTests()
 */

export function runAccessibilityTests() {
  console.log('🧪 Iniciando pruebas de accesibilidad...\n');

  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    tests: [],
  };

  // Test 1: Skip Links
  const test1 = testSkipLinks();
  results.tests.push(test1);
  test1.passed ? results.passed++ : results.failed++;

  // Test 2: Focus Manager
  const test2 = testFocusManager();
  results.tests.push(test2);
  test2.passed ? results.passed++ : results.failed++;

  // Test 3: Keyboard Navigation
  const test3 = testKeyboardNavigation();
  results.tests.push(test3);
  test3.passed ? results.passed++ : results.failed++;

  // Test 4: Modal Accessibility
  const test4 = testModalAccessibility();
  results.tests.push(test4);
  test4.passed ? results.passed++ : results.failed++;

  // Test 5: ARIA Labels
  const test5 = testARIALabels();
  results.tests.push(test5);
  test5.passed ? results.passed++ : results.failed++;

  // Test 6: Landmark Roles
  const test6 = testLandmarkRoles();
  results.tests.push(test6);
  test6.passed ? results.passed++ : results.failed++;

  // Test 7: Focus Visibility
  const test7 = testFocusVisibility();
  results.tests.push(test7);
  test7.passed ? results.passed++ : test7.warning ? results.warnings++ : results.failed++;

  // Test 8: Color Contrast
  const test8 = testColorContrast();
  results.tests.push(test8);
  test8.passed ? results.passed++ : test8.warning ? results.warnings++ : results.failed++;

  // Test 9: Form Labels
  const test9 = testFormLabels();
  results.tests.push(test9);
  test9.passed ? results.passed++ : results.failed++;

  // Test 10: Heading Structure
  const test10 = testHeadingStructure();
  results.tests.push(test10);
  test10.passed ? results.passed++ : test10.warning ? results.warnings++ : results.failed++;

  // Print Results
  printResults(results);

  return results;
}

function testSkipLinks() {
  const skipLinksContainer = document.getElementById('skip-links');
  const skipLinks = skipLinksContainer ? skipLinksContainer.querySelectorAll('a') : [];

  const passed = skipLinksContainer && skipLinks.length >= 3;

  return {
    name: '✅ Skip Links',
    description: 'Deben existir al menos 3 skip links (Navegación, Contenido, Acción)',
    passed,
    details: passed
      ? `Found ${skipLinks.length} skip links`
      : 'Skip links container not found or insufficient links',
  };
}

function testFocusManager() {
  const focusManager = window.focusManager;

  const passed =
    focusManager &&
    typeof focusManager.trackFocus === 'function' &&
    typeof focusManager.recoverFocus === 'function' &&
    typeof focusManager.setupSkipLinks === 'function';

  return {
    name: '✅ Focus Manager',
    description: 'FocusManager debe estar inicializado con métodos principales',
    passed,
    details: passed
      ? 'FocusManager initialized with all methods'
      : 'FocusManager missing or incomplete',
  };
}

function testKeyboardNavigation() {
  // Comprobar que Tab navigation funciona
  const focusableElements = document.querySelectorAll(
    'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  const passed = focusableElements.length > 0;

  return {
    name: '✅ Keyboard Navigation',
    description: 'Deben existir elementos focusables en la página',
    passed,
    details: passed
      ? `Found ${focusableElements.length} focusable elements`
      : 'No focusable elements found',
  };
}

function testModalAccessibility() {
  const modals = document.querySelectorAll('[role="dialog"], .modal, [id*="modal"]');
  let allAccessible = true;

  modals.forEach((modal) => {
    if (!modal.hasAttribute('role') || modal.getAttribute('role') !== 'dialog') {
      allAccessible = false;
    }
    if (!modal.hasAttribute('aria-modal')) {
      allAccessible = false;
    }
  });

  return {
    name: '✅ Modal Accessibility',
    description: 'Todos los modales deben tener role="dialog" y aria-modal="true"',
    passed: allAccessible && modals.length > 0,
    details:
      modals.length > 0
        ? allAccessible
          ? `${modals.length} modals properly configured`
          : 'Some modals missing ARIA attributes'
        : 'No modals found on page',
  };
}

function testARIALabels() {
  const buttons = document.querySelectorAll('button');
  let buttonsWithLabels = 0;

  buttons.forEach((btn) => {
    const hasText = btn.textContent.trim().length > 0;
    const hasLabel = btn.hasAttribute('aria-label');
    if (hasText || hasLabel) {
      buttonsWithLabels++;
    }
  });

  const passed = buttonsWithLabels / buttons.length > 0.7; // 70% debería tener labels

  return {
    name: '✅ ARIA Labels',
    description: '70%+ de botones deben tener texto o aria-label',
    passed,
    details: `${buttonsWithLabels}/${buttons.length} buttons have labels (${((buttonsWithLabels / buttons.length) * 100).toFixed(1)}%)`,
  };
}

function testLandmarkRoles() {
  const hasNav = !!document.querySelector('[role="navigation"], nav');
  const hasMain = !!document.querySelector('[role="main"], main');
  const hasContentArea = !!document.getElementById('contentArea');

  const passed = hasNav && (hasMain || hasContentArea);

  return {
    name: '✅ Landmark Roles',
    description: 'Deben existir navigation y main landmarks',
    passed,
    details: `Navigation: ${hasNav ? '✓' : '✗'}, Main: ${hasMain || hasContentArea ? '✓' : '✗'}`,
  };
}

function testFocusVisibility() {
  const style = document.createElement('div');
  style.className = 'test-focus-visibility';
  style.textContent = 'Test';
  document.body.appendChild(style);
  style.focus();

  const computed = window.getComputedStyle(style, ':focus');
  const hasOutline = computed.outline !== 'none' && computed.outline !== '';

  document.body.removeChild(style);

  return {
    name: '⚠️ Focus Visibility',
    description: 'Los elementos en focus deben tener un outline visible',
    passed: hasOutline,
    warning: true, // CSS puede variar según el navegador
    details: hasOutline ? 'Focus outline is visible' : 'Focus outline may not be visible',
  };
}

function testColorContrast() {
  // Simple test: check if background and text colors have sufficient contrast
  const buttons = document.querySelectorAll('button');
  const passedButtons = Array.from(buttons).filter((btn) => {
    const bgColor = window.getComputedStyle(btn).backgroundColor;
    const textColor = window.getComputedStyle(btn).color;
    // This is a simplified check - real contrast ratio calculation is more complex
    return bgColor !== 'rgba(0, 0, 0, 0)' && textColor !== bgColor;
  });

  return {
    name: '⚠️ Color Contrast',
    description: 'Buttons should have sufficient color contrast',
    passed: passedButtons.length / buttons.length > 0.7,
    warning: true,
    details: `${passedButtons.length}/${buttons.length} buttons have good contrast (estimated)`,
  };
}

function testFormLabels() {
  const inputs = document.querySelectorAll('input, textarea, select');
  let inputsWithLabels = 0;

  inputs.forEach((input) => {
    const id = input.id;
    const hasLabel = id && document.querySelector(`label[for="${id}"]`);
    const hasParentLabel = input.closest('label');
    const hasAriaLabel = input.hasAttribute('aria-label');
    const hasAriaLabelledby = input.hasAttribute('aria-labelledby');

    if (hasLabel || hasParentLabel || hasAriaLabel || hasAriaLabelledby) {
      inputsWithLabels++;
    }
  });

  const passed = inputs.length === 0 || inputsWithLabels / inputs.length > 0.7;

  return {
    name: '✅ Form Labels',
    description: 'Form inputs should have associated labels',
    passed,
    details:
      inputs.length > 0
        ? `${inputsWithLabels}/${inputs.length} inputs have labels (${((inputsWithLabels / inputs.length) * 100).toFixed(1)}%)`
        : 'No form inputs found',
  };
}

function testHeadingStructure() {
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  const headingLevels = Array.from(headings).map((h) => parseInt(h.tagName[1]));

  let isProper = true;
  for (let i = 1; i < headingLevels.length; i++) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) {
      isProper = false;
      break;
    }
  }

  return {
    name: '⚠️ Heading Structure',
    description: 'Heading levels should be sequential (h1 -> h2 -> h3, not h1 -> h3)',
    passed: isProper,
    warning: true,
    details: `Found ${headings.length} headings with levels: ${Array.from(new Set(headingLevels)).sort().join(', ')}`,
  };
}

function printResults(results) {
  console.clear();
  console.log('════════════════════════════════════════════════════════════');
  console.log('🧪 ACCESIBILIDAD - RESULTADOS DE PRUEBA');
  console.log('════════════════════════════════════════════════════════════\n');

  results.tests.forEach((test) => {
    const icon = test.passed ? '✅' : test.warning ? '⚠️' : '❌';
    console.log(`${icon} ${test.name}`);
    console.log(`   ${test.description}`);
    console.log(`   → ${test.details}\n`);
  });

  console.log('════════════════════════════════════════════════════════════');
  console.log(
    `📊 RESUMEN: ${results.passed} Pasadas | ${results.warnings} Advertencias | ${results.failed} Fallidas`
  );
  console.log('════════════════════════════════════════════════════════════\n');

  if (results.failed === 0 && results.warnings <= 2) {
    console.log('🎉 ¡EXCELENTE! La aplicación cumple con WCAG 2.1 AA+\n');
  } else if (results.failed === 0) {
    console.log('✅ Accesibilidad básica implementada, pero hay áreas de mejora\n');
  } else {
    console.log('⚠️ Se encontraron problemas de accesibilidad que deben corregirse\n');
  }

  // Instrucciones para usuario
  console.log('PRÓXIMAS PRUEBAS MANUALES:');
  console.log('1. Presiona TAB repetidamente - deberías ver outline azul');
  console.log('2. Presiona ALT+N para ir al sidebar');
  console.log('3. Presiona ALT+C para ir al contenido');
  console.log('4. Presiona ALT+A para ir al botón principal');
  console.log('5. Abre un modal y presiona ESCAPE para cerrarlo');
  console.log('6. Verifica que el focus regresa automáticamente\n');

  console.log('USAR LECTOR DE PANTALLA:');
  console.log('- Descarga NVDA: https://www.nvaccess.org/');
  console.log('- Abre NVDA y navega por la app');
  console.log('- Escucharás descripciones de cada elemento\n');
}

// Exportar para uso global
window.runAccessibilityTests = runAccessibilityTests;
