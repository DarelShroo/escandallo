/**
 * Inicializa el router de la aplicación.
 * @param {Object} config - Configuración del router (rutas, componentes, plantillas).
 * @returns {Object} Instancia del router con métodos públicos.
 */
export function router(config = {}) {
  const routes = config.routes || {};
  const components = config.components || {};
  const templates = config.templates || {};

  /**
   * Carga los estilos CSS de una entrada (ruta o componente) en paralelo.
   * @param {Object} entry - Configuración de la entrada.
   * @returns {Promise<void[]>} Promesa que se resuelve cuando se cargan los estilos.
   */
  function loadStyles(entry = {}) {
    const promises = (entry.styles || []).map((href) => {
      return new Promise((resolve, reject) => {
        if (document.querySelector(`link[href="${href}"]`)) {
          resolve();
          return;
        }
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.onload = () => resolve();
        link.onerror = () => {
          console.warn(`Failed to load style: ${href}`);
          resolve();
        };
        document.head.appendChild(link);
      });
    });
    return Promise.all(promises);
  }

  /**
   * Carga los scripts JS de una entrada dinámicamente.
   * @param {Object} entry - Configuración de la entrada.
   */
  async function loadScripts(entry = {}) {
    for (const src of (entry.scripts || [])) {
      try {
        const cacheBuster = `?t=${Date.now()}`;
        const module = await import(`../${src}${cacheBuster}`);
        if (module && typeof module.init === 'function') {
          module.init();
        }
      } catch (e) {
        console.error(`Error loading script ${src}:`, e);
      }
    }
  }

  /**
   * Inserta HTML en un contenedor con una posición específica.
   * @param {HTMLElement} container - Elemento contenedor.
   * @param {string} html - Contenido HTML.
   * @param {string} [position="replace"] - Posición de inserción.
   */
  function insertHtml(container, html, position = "replace") {
    if (!container) throw new Error("Contenedor no encontrado");
    switch (position) {
      case "append":
        container.insertAdjacentHTML("beforeend", html);
        break;
      case "prepend":
        container.insertAdjacentHTML("afterbegin", html);
        break;
      case "before":
        container.insertAdjacentHTML("beforebegin", html);
        break;
      case "after":
        container.insertAdjacentHTML("afterend", html);
        break;
      case "replace":
      default:
        container.innerHTML = html;
    }
  }

  /**
   * Obtiene el contenido de una plantilla HTML, usando caché si está disponible.
   * @param {string} templatePath - Ruta de la plantilla.
   * @returns {Promise<string>} Contenido HTML.
   */
  async function getTemplate(templatePath) {
    if (templates[templatePath]) {
      return templates[templatePath];
    }
    // Check preloaded templates injected by build script
    if (window.__PRELOADED_TEMPLATES__ && window.__PRELOADED_TEMPLATES__[templatePath]) {
        templates[templatePath] = window.__PRELOADED_TEMPLATES__[templatePath];
        return templates[templatePath];
    }
    try {
      const response = await fetch(templatePath);
      if (!response.ok) throw new Error(`Failed to load template: ${templatePath}`);
      const html = await response.text();
      templates[templatePath] = html;
      return html;
    } catch (e) {
      console.error(`Error loading template ${templatePath}:`, e);
      throw e;
    }
  }

  /**
   * Actualiza el estado activo de la barra lateral según la ruta actual.
   * @param {string} routeName - Nombre de la ruta actual.
   */
  function updateSidebarActiveState(routeName) {
    const sidebar = document.querySelector('.sidebar');
    if (!sidebar) return;

    // Remove active class from all items
    sidebar.querySelectorAll('li').forEach(li => {
      li.classList.remove('active');
    });

    // Add active class to the current route's item
    const activeLink = sidebar.querySelector(`a[data-target="${routeName}"]`);
    if (activeLink) {
      activeLink.parentElement.classList.add('active');
    }
  }

  /**
   * Carga una ruta específica.
   * @param {string} name - Nombre de la ruta.
   * @param {Object} options - Opciones de carga.
   */
  async function loadRoute(name, options = {}) {
    const {
      targetId = "containerTemplate",
      updateHistory = true,
      position = "replace",
    } = options;


    if (name !== 'login' && name !== 'registro' && !window.isAuthenticated) {
      console.warn('User not authenticated, redirecting to login');
      if (targetId === 'contentArea') {
        return loadRoute('login', { targetId: 'main', position: 'replace' });
      }
      return loadRoute('login', options);
    }


    if (name === 'usuarios') {
      const token = localStorage.getItem('authToken');
      let userRole = null;
      if (token) {
        try {
          const base64Url = token.split('.')[1];
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          const payload = JSON.parse(jsonPayload);
          userRole = payload.rol;
        } catch (e) {
          console.error('Error decoding token for route protection:', e);
        }
      }

      if (userRole !== 'admin') {
        console.warn('⛔ Acceso denegado: El usuario no es administrador. Ruta /usuarios está protegida.');

        if (targetId === 'contentArea') {
          return loadRoute('dashboard', { targetId: 'contentArea', position: 'replace' });
        }
        return;
      }
      console.log('✓ Acceso permitido: Usuario administrador accediendo a /usuarios');
    }

    const entry = routes[name];
    if (!entry) {
      console.error(`Ruta "${name}" no encontrada`);
      return;
    }

    try {

      const stylesPromise = loadStyles(entry);
      const templatePromise = getTemplate(entry.template);


      await stylesPromise;

      const html = await templatePromise;
      const container = document.getElementById(targetId);
      insertHtml(container, html, position);

      loadScripts(entry);

      // Update sidebar active state
      updateSidebarActiveState(name);

      if (updateHistory) {
        history.pushState(null, "", `/${name}`);
      }

      window.dispatchEvent(new CustomEvent('route-changed', { detail: { route: name } }));
    } catch (err) {
      console.error(err);
      const container = document.getElementById(targetId);
      if (container) container.innerHTML = "<p>Error cargando la página</p>";
    }
  }

  /**
   * Carga un componente específico.
   * @param {string} name - Nombre del componente.
   * @param {Object} options - Opciones de carga.
   */
  async function loadComponent(name, options = {}) {
    const { targetId = "containerTemplate", position = "append" } = options;
    const entry = components[name];
    if (!entry) {
      console.error(`Componente "${name}" no encontrado`);
      return;
    }

    try {

      const stylesPromise = loadStyles(entry);
      const templatePromise = getTemplate(entry.template);


      await stylesPromise;

      const html = await templatePromise;
      const container = document.getElementById(targetId);
      insertHtml(container, html, position);

      loadScripts(entry);
    } catch (err) {
      console.error(err);
      const container = document.getElementById(targetId);
      if (container)
        container.insertAdjacentHTML(
          "beforeend",
          "<p>Error cargando componente</p>"
        );
    }
  }

  /**
   * Inicializa la escucha de eventos de navegación.
   */
  function init() {

    handleLocation();


    window.addEventListener('popstate', () => {
      handleLocation();
    });
  }

  /**
   * Maneja el cambio de ubicación (URL).
   */
  async function handleLocation() {
    const path = location.pathname.replace(/^\/+/, '') || 'login';
    const entry = routes[path];

    if (!entry) {

      console.warn('Unknown route:', path);
      loadRoute('login', { targetId: 'main', updateHistory: false });
      return;
    }


    let targetId = entry.target || 'main';


    if (targetId === 'contentArea') {
      const contentArea = document.getElementById('contentArea');
      if (!contentArea) {

        await loadRoute('main', { targetId: 'main', updateHistory: false });
      }
    }

    loadRoute(path, { targetId, updateHistory: false });
  }

  return {
    loadRoute,
    loadComponent,
    init
  };
}
