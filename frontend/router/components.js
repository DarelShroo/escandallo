/**
 * Definición de componentes globales de la aplicación.
 * Cada componente define su plantilla, scripts y estilos.
 */
export const components = {
  header: {
    template: 'templates/header.html',
    scripts: ['components/header.js'],
    styles: ['css/header/header.css', 'css/header/media-queries.css'],
  },
  footer: {
    template: 'templates/footer.html',
    scripts: [],
    styles: ['css/footer/footer.css'],
  }
};
