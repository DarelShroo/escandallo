/**
 * VERIFICACIÓN RÁPIDA - Navegación por Teclado v2.0
 * Ejecutar en la consola del navegador: runQuickA11yCheck()
 */

export function runQuickA11yCheck() {
  console.clear();
  console.log('🧪 VERIFICACIÓN RÁPIDA DE ACCESIBILIDAD v2.0\n');

  const checks = {
    '✓ AccessibilityManager existe': !!window.accessibilityManager,
    '✓ AccessibilityManager inicializado': window.accessibilityManager?.initialized,
    '✓ Elementos focusables': document.querySelectorAll('button, a, input, [tabindex]:not([tabindex="-1"])').length > 0,
    '✓ ARIA live region': !!document.getElementById('accessibility-announcements'),
    '✓ CSS focus-visibility cargado': !!document.querySelector('link[href*="focus-visibility"]') || 
                                       document.querySelector('style')?.textContent?.includes('focus-visible'),
  };

  let passed = 0;
  let failed = 0;

  Object.entries(checks).forEach(([check, result]) => {
    const icon = result ? '✅' : '❌';
    console.log(`${icon} ${check}`);
    if (result) passed++;
    else failed++;
  });

  console.log(`\n📊 RESULTADO: ${passed} Pasadas, ${failed} Fallidas\n`);

  if (failed === 0) {
    console.log('✨ ¡TODO ESTÁ BIEN! Puedes probar:\n');
    console.log('1. Presiona TAB - deberías ver outline azul');
    console.log('2. Presiona TAB en un modal - focus atrapado');
    console.log('3. Presiona ESCAPE - cierra modal\n');
  } else {
    console.log('⚠️  Algunos items fallaron. Revisa:\n');
    console.log('- ¿Hiciste hard refresh? (Ctrl+Shift+R)');
    console.log('- ¿Los archivos estén correctamente importados?');
    console.log('- Abre DevTools Network y revisa errores\n');
  }

  // Info extra
  console.log('📋 INFO DEL SISTEMA:\n');
  console.log(`Focus Traps activos: ${window.accessibilityManager?.focusTrapStack?.length || 0}`);
  console.log(`Focus actual: ${document.activeElement?.tagName || 'BODY'}`);
  console.log(`Navegador: ${navigator.userAgent.split(' ').slice(-2)[0]}\n`);
}

// Hacer disponible globalmente
window.runQuickA11yCheck = runQuickA11yCheck;

console.log('✓ Quick check disponible: runQuickA11yCheck()');
