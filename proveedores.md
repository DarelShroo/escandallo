# Auditoría de Accesibilidad - Proveedores

## Estado Inicial

- **Problemas Detectados (axe DevTools):**
  - **Crítico:** Botones de acción sin texto discernible (falta `aria-label`).
  - **Grave (10):** Contraste insuficiente en textos de la tabla (`text-gray-500`).
  - **Grave (1):** Falta de encabezado de nivel 1 (`<h1>`).

## Correcciones Realizadas

### 1. Botones (Discernible Text)

- [x] Añadido `aria-label="Editar proveedor"` al botón de edición.
- [x] Añadido `aria-label="Eliminar proveedor"` al botón de eliminación.

### 2. Contraste

- [x] Mejorado contraste en tabla: `text-gray-500` -> `text-gray-700` en `proveedores.js`.

### 3. Estructura

- [x] Corregido encabezado principal: `<h2>` -> `<h1>` en `proveedores.html`.

### 4. WAVE Cleansing

- [x] **ARIA:** Unificado ID de modal a `modalTitleProveedor`.
- [x] **Estructura:** Promovido encabezado de modal `<h3>` -> `<h2>`.
- [x] **Redundancia:** Eliminados atributos `title` redundantes en paginación con MutationObserver.

## Resultado Final

- **axe DevTools:** 0 Errores (Esperado).
