# Auditoría de Accesibilidad - Inventario

## Estado Inicial

- **Problemas Detectados (axe DevTools):**
  - **Crítico:** Botones de acción sin texto discernible (falta `aria-label`).
  - **Menor:** Texto alternativo de imagen redundante (repite el nombre del producto).
  - **Estructura:** Falta de encabezado de nivel 1 (`<h1>`).

## Correcciones Realizadas

### 1. Botones (Discernible Text)

- [x] Añadido `aria-label="Editar item de inventario"` al botón de edición.
- [x] Añadido `aria-label="Eliminar item de inventario"` al botón de eliminación.

### 2. Imagen Redundante

- [x] Modificado atributo `alt` para ser decorativo (`alt=""`) si el nombre ya se muestra al lado, o usar un texto descriptivo distinto. _Se optó por mantenerlo vacío (`alt=""`) ya que el nombre del producto es visible inmediatamente después._

### 3. Estructura

- [x] Corregido encabezado principal: `<h2>` -> `<h1>` en `inventario.html`.

### 4. Contraste (Proactivo)

- [x] Mejorado contraste en tabla: `text-gray-500` -> `text-gray-700` en `inventario.js`.
