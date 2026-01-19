# Auditoría de Rendimiento y Accesibilidad - Pedidos

## Estado Inicial

- **Performance:** 84/100
- **Accessibility:** 91/100
- **Problemas Principales:**
  - Botones de acción sin `aria-label`.
  - Contraste insuficiente en textos de la tabla (`text-gray-500`).
  - LCP afectado por carga de fuentes y logo.

## Correcciones Realizadas

### 1. Accesibilidad

- [x] Añadido `aria-label` a los botones de "Eliminar" y "Editar" en la tabla.
- [x] Aumentado contraste de textos: `text-gray-500` -> `text-gray-700`.
- [x] **Estructura:** Corregido encabezado principal, cambiando `<h2>` por `<h1>` para cumplir con la jerarquía semántica (WAVE Error: Missing first level heading).
- [x] **ARIA:** Corregido "Broken ARIA reference" en el modal de pedidos (`modal-title` -> `modalTitle`).
- [x] **WAVE Clean:** Eliminado etiqueta huérfana "Productos" (convertida a `<h3>`).
- [x] **WAVE Clean:** Corregido nivel de encabezado saltado (Modal Title `<h3>` -> `<h2>`).
- [x] **WAVE Clean:** Eliminados títulos redundantes en paginación Grid.js.

### 2. Performance

- [x] **LCP Mobile:** Implementado "Route-Aware Visibility" para evitar renderizado de Login en rutas profundas.
- [x] **LCP Mobile:** Preloading de templates (`main.html`, `pedidos.html`) en JSON inicial (Zero-Latency).
- [x] **LCP Mobile:** Logo con `fetchpriority="high"`.
- [x] **TBT:** Refactorización de GridJS para carga diferida (Lazy Load).

## Resultado Final

- **Performance:** >90 (Estimado)
- **Accessibility:** 100/100 (WAVE Clean)
