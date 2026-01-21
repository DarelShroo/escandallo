/**
 * Script de debugging para navegación
 * Ejecuta esto en la consola del navegador (F12) para diagnosticar problemas de navegación
 */

console.log('%c=== DIAGNÓSTICO DE NAVEGACIÓN ===', 'color: blue; font-size: 16px; font-weight: bold');

// 1. Verificar window.App
console.log('\n1. Verificando window.App...');
if (window.App) {
    console.log('✅ window.App existe');
    console.log('  - loadRoute:', typeof window.App.loadRoute);
    console.log('  - loadComponent:', typeof window.App.loadComponent);
    console.log('  - init:', typeof window.App.init);
} else {
    console.error('❌ window.App NO existe');
}

// 2. Verificar rutas
console.log('\n2. Verificando rutas disponibles...');
if (window.App && window.App.routes) {
    console.log('Rutas disponibles:', Object.keys(window.App.routes));
} else {
    console.warn('⚠️  No se puede acceder a window.App.routes');
}

// 3. Verificar elementos del DOM
console.log('\n3. Verificando elementos del DOM...');
const checks = [
    { id: 'main', label: 'Contenedor main' },
    { id: 'contentArea', label: 'Contenedor contentArea' },
    { id: 'header', label: 'Header' },
    { id: 'footer', label: 'Footer' },
];

checks.forEach(({ id, label }) => {
    const el = document.getElementById(id);
    if (el) {
        console.log(`✅ ${label} (#${id}) encontrado`);
    } else {
        console.error(`❌ ${label} (#${id}) NO encontrado`);
    }
});

// 4. Verificar sidebar
console.log('\n4. Verificando sidebar...');
const sidebarLinks = document.querySelectorAll('.sidebar ul li a[data-target]');
if (sidebarLinks.length > 0) {
    console.log(`✅ Sidebar encontrado con ${sidebarLinks.length} links`);
    sidebarLinks.forEach(link => {
        console.log(`  - ${link.getAttribute('data-target')}`);
    });
} else {
    console.warn('⚠️  Sidebar no encontrado o sin links');
}

// 5. Verificar accesibilidad
console.log('\n5. Verificando accesibilidad...');
if (window.accessibilityManager) {
    console.log('✅ accessibilityManager existe');
} else {
    console.warn('⚠️  accessibilityManager NO existe');
}

// 6. Verificar autenticación
console.log('\n6. Verificando autenticación...');
const token = localStorage.getItem('authToken');
console.log('Token de autenticación:', token ? '✅ Presente' : '❌ No encontrado');
console.log('window.isAuthenticated:', window.isAuthenticated);

// 7. Función de prueba de navegación
console.log('\n7. Función de prueba disponible...');
window.testNavigation = function(route) {
    console.log(`\n🔄 Intentando navegar a: ${route}`);
    
    if (!window.App) {
        console.error('❌ window.App no existe');
        return;
    }
    
    if (!window.App.loadRoute) {
        console.error('❌ window.App.loadRoute no existe');
        return;
    }
    
    console.log('Ejecutando: window.App.loadRoute("' + route + '", { targetId: "contentArea", position: "replace" })');
    
    try {
        window.App.loadRoute(route, {
            targetId: 'contentArea',
            position: 'replace'
        });
        console.log('✅ Navegación iniciada');
    } catch (error) {
        console.error('❌ Error en navegación:', error);
    }
};

console.log('Use: testNavigation("dashboard")');
console.log('Use: testNavigation("productos")');
console.log('Use: testNavigation("pedidos")');

// 8. Información de URL actual
console.log('\n8. URL actual:', window.location.href);
console.log('Pathname:', window.location.pathname);

console.log('\n%c=== FIN DIAGNÓSTICO ===', 'color: blue; font-size: 16px; font-weight: bold');

// Escuchar eventos de navegación
console.log('\n9. Escuchando eventos de navegación...');
window.addEventListener('route-changed', (e) => {
    console.log('📍 Evento route-changed disparado:', e.detail);
});

// Verificar si hay errores en consola
console.log('\n✅ Script de diagnóstico cargado correctamente.');
console.log('📌 Revisa la consola anterior para ver si hay errores que expliquen el problema de navegación.');
