/**
 * Definición de rutas de la aplicación.
 * Mapea URLs a configuraciones de plantillas, scripts y estilos.
 */
export const routes = {
  main: {
    template: 'templates/main.html',
    scripts: ['components/sidebar.js'],
    styles: ['css/main/main.css', 'css/main/sidebar.css', 'css/main/modal.css', 'css/header/media-queries.css', 'css/main/sidebar-logout.css', 'css/components/notification.css'],
    target: 'main',
  },
  dashboard: {
    template: 'templates/dashboard.html',
    scripts: ['components/dashboard.js'],
    styles: ['css/dashboard/dashboard.css', 'css/activity/activity.css'],
    target: 'contentArea',
  },
  productos: {
    template: 'templates/productos.html',
    scripts: ['components/productos.js'],
    styles: ['css/productos/productos.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  recetas: {
    template: 'templates/recetas.html',
    scripts: ['components/recetas.js'],
    styles: ['css/recetas/recetas.css', 'css/activity/activity.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  pedidos: {
    template: 'templates/pedidos.html',
    scripts: ['components/pedidos.js'],
    styles: ['css/pedidos/pedidos.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  inventario: {
    template: 'templates/inventario.html',
    scripts: ['components/inventario.js'],
    styles: ['/css/vendor/mermaid.min.css', 'css/inventario/inventario.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  proveedores: {
    template: 'templates/proveedores.html',
    scripts: ['components/proveedores.js'],
    styles: ['css/proveedores/proveedores.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  perfil: {
    template: 'templates/perfil.html',
    scripts: ['components/perfil.js'],
    styles: ['css/perfil/perfil.css?v=1'],
    target: 'contentArea',
  },
  login: {
    template: 'templates/login.html',
    scripts: ['components/login.js'],
    styles: [],
    target: 'main',
  },
  registro: {
    template: 'templates/registro.html',
    scripts: ['components/registro.js'],
    styles: ['css/registro/registro.css'],
    target: 'main',
  },
  recepcion: {
    template: 'templates/recepcion-list.html',
    scripts: ['components/recepcion-list.js'],
    styles: ['css/recepcion/recepcion.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  'recepcion-form': {
    template: 'templates/recepcion-form.html',
    scripts: ['components/recepcion-form.js'],
    styles: ['css/recepcion/recepcion.css'],
    target: 'contentArea',
  },
  usuarios: {
    template: 'templates/usuarios.html',
    scripts: ['components/usuarios.js'],
    styles: ['css/usuarios/usuarios.css', 'css/components/grid-overrides.css', 'css/components/table-layout.css'],
    target: 'contentArea',
  },
  incidencias: {
    template: 'templates/incidencias.html',
    scripts: ['components/incidencias.js'],
    styles: ['css/components/table-layout.css'],
    target: 'contentArea',
  },
};
