# Auditoría de Accesibilidad - Incidencias

## Estado Inicial

- **Problemas Detectados (axe DevTools):**
  - **Grave:** Contraste insuficiente en textos descriptivos (`text-gray-500` -> 4.39:1) y valores numéricos ("0" en verde -> 3.29:1).
  - **Grave:** Contenedores con scroll (`overflow-x-auto`) no accesibles mediante teclado (falta `tabindex="0"`).
  - **Grave (1):** Botón "Resolver Incidencia" con contraste insuficiente (1.04:1 vs 4.5:1 esperado).
  - **Estructura:** Falta de encabezado de nivel 1 (`<h1>`).

## Correcciones Realizadas

### 1. Contraste

- [x] Mejorado texto descriptivo: `text-gray-500` -> `text-gray-700`.
- [x] Mejorado texto estado: `text-green-600` -> `text-green-700`, `text-red-600` -> `text-red-700` (y blue).

### 2. Teclado (Scrollable Regions)

- [x] Añadido `tabindex="0"` y `role="region"` con `aria-label` a los contenedores `overflow-x-auto`.

### 3. Estructura

- [x] Corregido encabezado principal: `<h2>` -> `<h1>` en `incidencias.html`.
- [x] Corregido orden de encabezados: `<h3>` -> `<h2>` en tarjetas de incidencia (`incidencias.js`).

### 4. Refinamiento (Iteración 2)

- [x] **Contraste:** Aumentado contraste de `text-red-600` a `text-red-700`.
- [x] **Landmarks Únicos:** `aria-label` dinámico.

### 5. Refinamiento (Iteración 3)

- [x] **Contraste Naranja:** Stats `text-orange-600` -> `text-orange-800`.
- [x] **Contraste Gris/Rojo:** Proveedor `text-gray-500` -> `text-gray-700` (sobre fondo rojo claro).
- [x] **Botón Resolver:** `bg-orange-600` -> `bg-brand-dark` (rojo corporativo, forzado con estilo en línea para garantizar contraste > 7:1).

### 6. Auditoría WAVE (Final)

#### Problemas Detectados

- **Errores de Contraste (14):** Texto gris claro (`text-gray-500`) en etiquetas y valores.
- **Referencia ARIA Rota (1):** El modal apuntaba a un ID inexistente (`modal-title`).
- **Alertas de Tabla (5):** Falta de descripción/caption en las tablas de productos.

#### Correcciones Implementadas

- [x] **Contraste Global:** Reemplazado todo uso de `text-gray-500` por `text-gray-700` y `text-yellow-700` por `text-yellow-800`.
- [x] **ARIA Modal:** Corregido `aria-labelledby="modalResolverTitle"` en `incidencias.html`.
- [x] **Captions:** Añadido `<caption class="sr-only">Detalle de productos...</caption>` dinámicamente a las tablas.
