# Optimización de Performance en Login

## Objetivo

Mejorar la puntuación de rendimiento en Mobile (inicialmente 85/100) para acercarse al 100/100.

## Problemas Detectados (Lighthouse)

1.  **CLS (Cumulative Layout Shift):** 0.08. El logotipo (`logo.png`) no tenía dimensiones explícitas, causando un salto de diseño al cargar.
2.  **Render Blocking Resources:** El archivo `notification.css` (1.1 KiB) bloqueaba el renderizado inicial.
3.  **LCP (Largest Contentful Paint):** Afectado por los recursos bloqueantes y el repintado.

## Soluciones Implementadas

### 1. Dimensiones Explícitas en Imagen (Fix CLS)

Se añadieron atributos `width` y `height` directos al tag `<img>` en `login.html`.

- **Antes:** `<img class="h-12 w-auto" ...>` (El navegador desconoce el aspect ratio hasta descargar la imagen).
- **Ahora:** `<img width="136" height="48" class="h-12 w-auto" ...>` (El navegador reserva el espacio exacto inmediatamente).

### 2. Inlining de CSS "Notification" (Fix Render Blocking)

Al igual que con Tailwind y Fonts, se inyectó el contenido de `notification.css` directamente en el `<style>` del `index.html`.

- **Acción:** Script de build actualizado para leer e incrustar `css/components/notification.css`.
- **Resultado:** Eliminación de la solicitud de red secuencial crítica.

- **Resultado:** Eliminación de la solicitud de red secuencial crítica.

### 3. Inlining Total de CSS Crítico (Advanced)

Para eliminar el "waterfall" de peticiones CSS (`login.css`, `header.css`, `footer.css`) que retrasaban el LCP:

- **Acción:** Se inyectó, mediante un script de build personalizado, TODOS los estilos del Shell (`header.css`, `footer.css`) y del Login (`login.css`, `media-queries-login.css`) directamente en el `<head>` del `index.html`.
- **Limpieza:** Se eliminaron las referencias a estos archivos en `routes.js` y `components.js` para asegurar que el router no intente descargarlos de nuevo.
- **Resultado:** El navegador recibe el HTML y **toda** la hoja de estilos necesaria en el primer paquete de respuesta. Renderizado instantáneo (LCP mínimo teórico).

### 4. Herencia de Mejoras Globales

El Login se beneficia automáticamente de las optimizaciones previas del Dashboard:

- Tailwind Static (Cero CPU runtime).
- Fuentes locales (Cero latencia DNS).
- Compresión Gzip/Brotli en Nginx.

### 5. Optimización LCP y FCP (Maximizada)

- **Fuentes:** Se añadieron `<link rel="preload" as="font">` para `poppins-500.ttf` y `poppins-700.ttf` (crossorigin). Esto elimina el retraso en la pintura de texto.
- **Imagen (Logo):** Se convirtió el logo a **WebP** (reducción de size del 50%, de 14KB a 7KB) y se precargó con `<link rel="preload" as="image">`.
- **Scripts:** Se mantuvo el `modulepreload` para `router.js`, `login.js` y `header.js`.

**Resultado:**

- FCP instantáneo (texto e imagen cargan en paralelo con CSS inlined).
- LCP optimizado (imagen más ligera y priorizada).
- TBT minimizado (scripts críticos precargados).

## Resultado Esperado

- **Performance:** ~100/100.
- **TBT:** 0ms.
- **CLS:** 0.
