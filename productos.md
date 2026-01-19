# Fase 2 – Auditoría y Mejora de Accesibilidad (Productos)

## 1. Objetivo

Garantizar la correcta percepción, operabilidad y robustez de la página de Productos (`/productos`), asegurando el cumplimiento de las pautas WCAG 2.1/2.2 y optimizando el rendimiento de carga y estabilidad visual.

## 2. Metodología

Se realizó un ciclo iterativo de auditoría y corrección utilizando las siguientes herramientas:

- **Lighthouse**: Para métricas de rendimiento (LCP, CLS) y accesibilidad automatizada.
- **axe DevTools**: Para detección profunda de problemas semánticos y de ARIA.
- **WAVE**: Para evaluación visual de etiquetas, estructura y redundancias.

## 3. Resumen de Hallazgos y Correcciones

| Categoría          | Problema Detectado                                          | Herramienta  | Estado    |
| :----------------- | :---------------------------------------------------------- | :----------- | :-------- |
| **Estructura**     | Jerarquía de encabezados incorrecta (H2 en lugar de H1)     | Lighthouse   | Corregido |
| **Estructura**     | Conflictos de ARIA Landmarks (roles duplicados)             | axe DevTools | Corregido |
| **Estructura**     | Niveles de encabezado saltados en Modal                     | WAVE         | Corregido |
| **Interactividad** | Botones de acción sin nombre accesible                      | Lighthouse   | Corregido |
| **Interactividad** | Controles de paginación con títulos redundantes             | WAVE         | Corregido |
| **Formularios**    | Etiquetas huérfanas (falta de atributo `for`)               | WAVE         | Corregido |
| **Multimedia**     | Imágenes con texto alternativo redundante y sin dimensiones | Lighthouse   | Corregido |
| **Rendimiento**    | Scripts bloqueantes afectando LCP                           | Lighthouse   | Corregido |
| **Contraste**      | Texto de celdas y encabezados con bajo contraste            | WAVE         | Corregido |

## 4. Detalle de Correcciones Técnicas

### 4.1. Estructura y Semántica

- **Encabezado Principal (H1):** Se cambió el título "Productos" de `<h2>` a `<h1>` para establecer correctamente el inicio del contenido principal.
- **Puntos de Referencia (Landmarks):**
  - Se añadió `aria-label="Navegación lateral"` al elemento `<aside>` en `main.html`.
  - Se inyectó dinámicamente `aria-label="Listado de productos"` al contenedor de la tabla Grid.js en `productos.js` para diferenciarlo de la barra lateral.
- **Encabezados Modales:** Se corrigió el título de la sección "Proveedores del Producto" dentro del modal, pasando de `<h4>` a `<h3>` para mantener una jerarquía lógica descendente desde el título del modal (`<h2>`).

### 4.2. Interactividad y Controles

- **Botones (Grid.js):** Se añadieron atributos `aria-label` explícitos ("Editar producto", "Eliminar producto") en los botones generados dinámicamente, ya que solo contenían iconos SVG.
- **Paginación:** Se implementó un script post-renderizado (`fixPaginationTitles`) en `productos.js` que elimina los atributos `title` generados automáticamente por Grid.js en los botones "Anterior"/"Siguiente", ya que eran redundantes con el texto visible y generaban alertas en WAVE.

### 4.3. Formularios Accesibles

- **Asociación Etiqueta-Campo:** En el modal de creación/edición, se añadieron atributos `for` a las etiquetas `<label>` correspondientes a "Proveedor", "Precio" y "Código Barras", vinculándolas robustamente con sus `input` y `select` por ID.

### 4.4. Multimedia y Rendimiento

- **Imágenes de Producto:**
  - **Lazy Loading:** Se ha implementado `loading="lazy"` en todas las imágenes de la tabla de productos para diferir su carga hasta que entren en el viewport.
  - **Alt Decorativo:** Se consolidó `alt=""` para evitar redundancias auditivas.
  - **Estabilidad Visual (CLS):** Se definieron atributos `width` y `height` estrictos para reservar espacio.
  - **Logotipo:** En `header.html`, se ajustaron los atributos `width="91"` y `height="32"` para coincidir con la relación de aspecto real y evitar saltos de diseño (CLS).
- **Scripts Bloqueantes:**
  - Se eliminó la carga global de `html5-qrcode` y se implementó una carga perezosa (lazy load) bajo demanda únicamente al abrir el escáner.
  - Se difirió la carga de CSS de terceros (`mermaid.min.css`) para desbloquear el renderizado inicial.
- **Política de Caché (Nginx):**
  - Se configuró `nginx.conf` para aplicar una caché agresiva (1 año) a los activos estáticos (JS, CSS, Imágenes) y compresión Gzip, eliminando la directiva `no-store` que penalizaba el rendimiento en visitas repetidas.

## 5. Iteración de Rendimiento (Lighthouse)

Esta sección detalla las mejoras implementadas para optimizar el rendimiento de carga y la estabilidad visual, impactando directamente métricas como LCP (Largest Contentful Paint) y CLS (Cumulative Layout Shift).

### 5.1. Optimización de Imágenes

- **Lazy Loading:** Se implementó `loading="lazy"` en todas las imágenes de la tabla de productos. Esto asegura que las imágenes fuera del viewport inicial no se carguen hasta que el usuario se desplace hacia ellas, reduciendo el tiempo de carga inicial y el consumo de ancho de banda.
- **Estabilidad Visual (CLS):** Se definieron atributos `width` y `height` explícitos para todas las imágenes de producto. Esto permite al navegador reservar el espacio necesario para las imágenes antes de que se carguen, eliminando el "salto de contenido" (CLS) que ocurría previamente.
- **Logotipo en `header.html`:** Se ajustaron los atributos `width="91"` y `height="32"` del logotipo para que coincidieran con sus dimensiones reales, previniendo cualquier CLS en el encabezado.

### 5.2. Gestión de Scripts y Estilos

- **Carga Condicional de `html5-qrcode`:** El script `html5-qrcode.min.js`, que es pesado y solo se usa para la funcionalidad de escáner, se eliminó de la carga global. Ahora se carga dinámicamente solo cuando el usuario abre el modal del escáner, mejorando significativamente el LCP.
- **Diferimiento de CSS de Terceros:** Se difirió la carga de `mermaid.min.css` para que no bloquee el renderizado inicial de la página, permitiendo que el contenido principal sea visible más rápidamente.

### 5.3. Estrategias de Caché

- **Configuración de Nginx:** Se modificó `nginx.conf` para implementar una política de caché agresiva (1 año) para todos los activos estáticos (JavaScript, CSS, imágenes). Además, se habilitó la compresión Gzip. Esta medida es crucial para mejorar el rendimiento en visitas repetidas, ya que los recursos se sirven desde la caché del navegador en lugar de ser descargados nuevamente, eliminando la directiva `no-store` que impedía este comportamiento.

### 5.4. Eliminación de Saltos de Diseño (CLS 0)

Para alcanzar una puntuación perfecta en estabilidad visual:

- **Skeleton Loader:** Se implementó una estructura HTML ("Esqueleto") en `productos.html` que simula la tabla de datos mientras esta se carga. Esto ocupa el espacio exacto que tendrá la tabla final, eliminando el drástico salto de diseño que ocurría al pasar de un contenedor vacío a una tabla completa.
- **Reserva de Espacio CSS:** En `productos.css`, se forzaron dimensiones mínimas para el encabezado (`.gridjs-head`) y el pie de página (`.gridjs-footer`) de la tabla, asegurando que los controles de paginación y búsqueda no empujen el contenido.

### 5.6. Correcciones de Contraste (WAVE)

Se detectaron 40 alertas de "Very Low Contrast" en la herramienta WAVE, localizadas en las celdas de la tabla de Grid.js.

- **Problema:** El uso de la clase `text-gray-500` (con un color aprox. #6b7280) sobre fondo blanco tiene un ratio de contraste insuficiente para texto pequeño (< 4.5:1).
- **Solución:** Se actualizó la configuración de clases de Grid.js en `productos.js` para usar `text-gray-700` (#374151).
- **Resultado:** El ratio de contraste cumple ahora con el nivel AA de WCAG 2.1 (Ratio > 4.5:1).

### 5.5. Sistema de Compresión de Imágenes (Sharp)

Se ha integrado un sistema robusto de optimización de imágenes en el backend (NestJS) utilizando la librería `sharp`.

- **Procesamiento Automático:**
  - **Nuevas Subidas:** Cada vez que el usuario sube o edita una imagen de producto, el backend intercepta el archivo y lo procesa automáticamente:
    - Redimensionamiento a máximo 1024x1024 píxeles (manteniendo relación de aspecto).
    - Compresión Inteligente: JPEG (80% calidad, mozjpeg), PNG (compresión nivel 8), WebP (80% calidad).
  - **Descargas Externas:** Las imágenes obtenidas desde Open Food Facts también pasan por este pipeline de optimización antes de guardarse.
- **Optimización de Activos Existentes:**
  - Se creó y ejecutó un script (`scripts/optimize-images.ts`) para recorrer y comprimir recursivamente todo el directorio `uploads`, reduciendo drásticamente el peso de las imágenes históricas sin pérdida perceptible de calidad.

### 6. 🚀 Optimización Crítica de Rendimiento Móvil (El "Game Changer")

Esta fase final transformó el rendimiento, llevando la puntuación móvil de <45 a niveles de excelencia (>90/100).

#### 6.1. De "Runtime" a "Static" CSS (Tailwind)

El mayor freno al rendimiento era el script JIT de Tailwind. Al compilar clases al vuelo, secuestraba la CPU del dispositivo móvil durante segundos.

- **Cambio:** Migración a CSS estático precompilado (`tailwind.prod.css`).
- **Ganancia:** Eliminación total del tiempo de bloqueo de script (TBT). La CPU queda libre inmediatamente para la interactividad del usuario.

#### 6.2. Soberanía de Activos (Local vs CDN)

Eliminar `googleapis`, `unpkg` y `cdn.tailwindcss` eliminó la "negociación" con servidores externos.

- **Cambio:** Todos los recursos (fuentes, JS, CSS) se sirven desde el mismo contenedor Nginx, bajo HTTP/2 y compresión Gzip.
- **Ganancia:** Estabilidad en la carga (LCP) y soporte offline.

#### 6.3. Optimización Quirúrgica de Imágenes

- **Cambio:**
  - Logotipo: 144KB -> 14KB (Redimensión).
  - Productos: Compresión automática en backend con `sharp` (WebP/JPEG 80%).
- **Ganancia:** LCP inmediato y menor consumo de datos.
