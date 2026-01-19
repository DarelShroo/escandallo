import { router } from '../router/router.js';
import { components } from '../router/components.js';
import { routes } from '../router/routes.js';

/**
 * Inicialización principal de la aplicación.
 * Configura el router, verifica la autenticación y carga los componentes globales.
 */
document.addEventListener('DOMContentLoaded', async () => {

  const token = localStorage.getItem('authToken');
  window.isAuthenticated = !!token;

  const App = router({
    components,
    routes,
    templates: {}
  });

  window.App = App;

  App.loadComponent('header', { targetId: 'header', position: 'replace' });
  App.loadComponent('footer', { targetId: 'footer', position: 'replace' });

  if (window.isAuthenticated) {

    const path = location.pathname.replace(/^\/+/, '');
    if (!path || path === 'login') {
      history.replaceState({}, '', '/dashboard');
    }
  } else {

    history.replaceState({}, '', '/login');
  }

  App.init();
  document.documentElement.classList.remove('app-loading');
});
