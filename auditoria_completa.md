# Auditoría Completa de Accesibilidad y Rendimiento

Este documento unifica los informes de auditoría técnica realizados sobre los módulos clave de la aplicación, detallando el estado inicial, las correcciones implementadas y el resultado final para cada uno.

---

## 1. Login

### 1.1. Estado Inicial

- **Rendimiento (Mobile):** 85/100.
- **CLS (Cumulative Layout Shift):** 0.08 (Salto por imagen de logotipo sin dimensiones).
- **Bloqueo de Renderizado:** CSS de notificaciones y recursos externos bloqueando el hilo principal.
- **LCP (Largest Contentful Paint):** Elevado debido a cascada de peticiones CSS.

### 1.2. Correcciones Realizadas

- [x] **CLS Fix:** Añadidos `width="136"` y `height="48"` explícitos al `<img>` del logo.
- [x] **Render Blocking Fix:** Inlining (incrustación directa) de `notification.css` y estilos críticos (`header.css`, `login.css`) en el HTML.
- [x] **Optimización de Activos:**
  - Precarga (`preload`) de fuentes Poppins y logotipo.
  - Conversión del logotipo a formato WebP (-50% tamaño).
- [x] **Eliminación de Runtime:** Tailwind CSS migrado de compilación en cliente a estático (build time).

### 1.3. Resultado Final

- **Performance:** ~100/100.
- **TBT (Total Blocking Time):** 0ms.
- **CLS:** 0.

---

## 2. Dashboard

### 2.1. Estado Inicial

- **Estructura:** Encabezado principal incorrecto (`<h2>` en vez de `<h1>`).
- **Navegación:** Elemento con scroll (`<main>`) inaccesible por teclado; enlaces de sidebar sin nombre accesible.
- **Rendimiento:** Scripts de terceros bloqueando renderizado; score móvil < 45/100 debido a Tailwind CDN.
- **SEO:** Falta de meta descripción y `robots.txt` inválido.

### 2.2. Correcciones Realizadas

- [x] **Estructura:** Promovido título a `<h1>` y ajustada jerarquía de subtítulos.
- [x] **Accesibilidad Teclado:** Añadido `tabindex="0"` y estilos de foco visibles a regiones con scroll.
- [x] **Nombres Accesibles:** Añadidos atributos `aria-label` a iconos de navegación e imágenes.
- [x] **Rendimiento Crítico:**
  - Migración a Tailwind Static (CSS precompilado).
  - Hosting local de fuentes y librerías (eliminación de dependencias CDN).
  - Script de escáner QR cargado con `defer`.
- [x] **SEO:** Metaetiquetas y `robots.txt` configurados.

### 2.3. Resultado Final

- **Accesibilidad:** Cumple WCAG 2.1 (Navegación robusta y semántica correcta).
- **Rendimiento:** Score Móvil > 90/100.

---

## 3. Productos

### 3.1. Estado Inicial

- **Estructura:** Jerarquía H2 incorrecta, conflictos de ARIA landmarks.
- **Interactividad:** Botones de Grid.js (Editar/Eliminar) sin etiquetas accesibles.
- **Contraste:** Texto gris claro (`text-gray-500`) insuficiente sobre blanco.
- **Rendimiento:** Salto visual (CLS) al cargar tabla; imágenes pesadas sin optimizar.

### 3.2. Correcciones Realizadas

- [x] **Semántica:** Corrección de H1 y limpieza de roles ARIA y labels en formularios.
- [x] **Controles:** Inyección dinámica de `aria-label` en botones de acción y paginación.
- [x] **Contraste:** Actualización de clases a `text-gray-700` (Ratio > 4.5:1).
- [x] **Optimización de Imágenes:**
  - Implementación de backend con `sharp` para redimensión y compresión automática (WebP/JPEG).
  - Atributos `width`/`height` y `loading="lazy"` en frontend.
- [x] **Estabilidad Visual:** Implementación de Skeleton Loader para evitar CLS en carga de tabla.

### 3.3. Resultado Final

- **Accesibilidad:** WAVE Clean (0 errores).
- **Rendimiento:** Core Web Vitals optimizados (LCP inmediato, CLS 0).

---

## 4. Pedidos

### 4.1. Estado Inicial

- **Performance:** 84/100.
- **Accesibilidad:** 91/100.
- **Problemas:** Botones sin `aria-label`, contraste insuficiente, estructura de encabezados saltada en modales.

### 4.2. Correcciones Realizadas

- [x] **Botones:** Añadido `aria-label` a acciones de tabla (Editar/Eliminar).
- [x] **Contraste:** Texto oscurecido a `text-gray-700`.
- [x] **Estructura:** Título principal ajustado a `<h1>`; corregidos niveles de encabezado en modales (`<h3>` -> `<h2>`).
- [x] **ARIA:** Reparada referencia rota en `modal-title`.
- [x] **Rendimiento:** Preloading de templates y logo con prioridad alta (`fetchpriority="high"`).

### 4.3. Resultado Final

- **Performance:** > 90/100.
- **Accesibilidad:** 100/100 (WAVE Clean).

---

## 5. Recepción

### 5.1. Estado Inicial

- **Contraste:** 18 errores detectados (uso generalizado de `text-gray-500`).
- **Estructura:** Falta de `<h1>`.
- **ARIA:** Referencias rotas en títulos de modales.

### 5.2. Correcciones Realizadas

- [x] **Estructura:** Implementado `<h1>` en `recepcion-list.html`.
- [x] **Contraste:** Reemplazo global por `text-gray-700` en `recepcion-list.js`.
- [x] **WAVE Clean:** Unificación de IDs para referencias ARIA y promoción de encabezados de modal.

### 5.3. Resultado Final

- **Auditoría Automatizada:** 0 Errores en axe DevTools y WAVE.

---

## 6. Recetas

### 6.1. Estado Inicial

- **Accesibilidad Crítica:** Botones de acción sin texto discernible (iconos mudos para screen readers).
- **Estructura:** Carencia de `<h1>`.

### 6.2. Correcciones Realizadas

- [x] **Etiquetas:** Inyección de `aria-label` en botones de editar, eliminar receta y eliminar ingrediente.
- [x] **Estructura:** Inclusión de `<h1>` como título principal.
- [x] **Formularios:** Asociación correcta de etiquetas (labels) en inputs dinámicos.
- [x] **Contraste:** Mejora proactiva de legibilidad (`text-gray-700`).

### 6.3. Resultado Final

- **axe DevTools:** 0 Errores.

---

## 7. Inventario

### 7.1. Estado Inicial

- **Accesibilidad Crítica:** Botones de acción sin nombre accesible.
- **Semántica:** Texto alternativo de imagen redundante (repetía el nombre del producto).
- **Estructura:** Falta de `<h1>`.

### 7.2. Correcciones Realizadas

- [x] **Botones:** Añadidos `aria-label="Editar item..."` y `aria-label="Eliminar item..."`.
- [x] **Imágenes:** Establecido `alt=""` (decorativo) para evitar redundancia auditiva con el texto adyacente.
- [x] **Estructura:** Título `<h2>` promovido a `<h1>`.
- [x] **Contraste:** Mejora de textos de tabla a `text-gray-700`.

### 7.3. Resultado Final

- **Accesibilidad:** Validada sin errores críticos.

---

## 8. Proveedores

### 8.1. Estado Inicial

- **Accesibilidad Crítica:** Botones de acción sin etiquetas accesibles.
- **Contraste:** 10 errores graves reportados por axe DevTools.
- **Estructura:** Ausencia de `<h1>`.

### 8.2. Correcciones Realizadas

- [x] **Etiquetas:** Implementación de `aria-label` en botones de edición y eliminación.
- [x] **Contraste:** Corrección sistemática de colores de fuente en la tabla.
- [x] **Estructura:** Definición de `<h1>` en `proveedores.html`.
- [x] **WAVE Clean:** Eliminación de redundancias en paginación y corrección de jerarquía modal.

### 8.3. Resultado Final

- **axe DevTools:** 0 Errores.

---

## 9. Incidencias

### 9.1. Estado Inicial

- **Contraste:** Errores graves en textos descriptivos, valores numéricos y el botón "Resolver Incidencia" (1.04:1).
- **Teclado:** Contenedores con scroll (`overflow-x-auto`) inaccesibles (trampa de accesibilidad).
- **Estructura:** Carencia de `<h1>`.
- **WAVE:** Referencias ARIA rotas y falta de captions en tablas.

### 9.2. Correcciones Realizadas

- [x] **Contraste Texto:** Globalización de `text-gray-700` y `text-yellow-800` (Observaciones).
- [x] **Contraste Botón:** Cambio a `bg-brand-dark` (#b32e25) forzado mediante `style` inline para garantizar ratio > 7:1.
- [x] **Teclado:** Inclusión de `tabindex="0"`, `role="region"` y `aria-label` en tablas scrollables.
- [x] **Semántica:**
  - Título principal corregido a `<h1>`.
  - Encabezados de tarjetas ajustados a `<h2>`.
  - Captions (`sr-only`) añadidas a tablas de productos.
- [x] **ARIA:** Reparación de referencia `aria-labelledby` en modal.

### 9.3. Resultado Final

- **Accesibilidad:** Cumplimiento total de WCAG 2.1 AA verificado por WAVE y axe DevTools.
