# Fase 2 – Mejora de la accesibilidad perceptible (Dashboard)

## Objetivo

Garantizar la correcta percepción y operabilidad del panel de control según WCAG y optimizar el rendimiento.

## Metodología

Análisis con Lighthouse, axe DevTools y WAVE, corrección y verificación.

## Trabajo técnico realizado

### Jerarquía de encabezados (H1 y Orden)

- **Problema:** Título principal como `<h2>` y salto incorrecto a `<h3>` en "Actividad".
- **Herramienta:** axe DevTools / WAVE / Lighthouse.
- **Evidencia:** "Page must have level-one heading" y "Heading levels should only increase by one".
- **Corrección:** Cambio de `<h2>` a `<h1>` y de `<h3>` a `<h2>`.
- **Cambio (HTML):**

```html
<h1 class="text-2xl font-bold">Dashboard</h1>
<h2>Actividad Reciente</h2>
```

- **Justificación:** Estructura lógica semántica (WCAG 1.3.1).

### Elemento Scrollable (Teclado y Foco)

- **Problema:** Región `<main>` con scroll sin acceso por teclado y foco oculto.
- **Herramienta:** axe DevTools.
- **Evidencia:** "Scrollable region must be keyboard accessable" y "Ensure controls do not have focus hidden".
- **Corrección:** Añadido `tabindex="0"` y estilos `focus:ring-2` al contenedor principal.
- **Cambio (HTML):**

```html
<div id="main" tabindex="0" class="focus:ring-2 ...">...</div>
<main tabindex="0" class="focus:ring-2 ...">...</main>
```

- **Justificación:** Operabilidad por teclado y foco visible (WCAG 2.1.1, 2.4.7).

### Enlaces de Navegación (Texto y Títulos)

- **Problema:** Enlaces sin nombre accesible confiable para todas las herramientas (Lighthouse flag "Links do not have a discernible name").
- **Herramienta:** Lighthouse / axe.
- **Evidencia:** "Links do not have a discernible name".
- **Corrección:** Inclusión de atributo `aria-label` explícito en cada enlace de la barra lateral.
- **Cambio (HTML):**

```html
<a href="#" aria-label="Dashboard" class="...">
  <!-- Icono y span sr-only -->
</a>
```

- **Justificación:** Garantiza un nombre accesible robusto (WCAG 4.1.2) y soluciona el fallo en Lighthouse.

### Imágenes e Información (CLS y Alt)

- **Problema:** Logotipo sin dimensiones explícitas y falta de nombre accesible.
- **Herramienta:** Lighthouse / axe DevTools.
- **Evidencia:** "Image elements do not have explicit width and height" (Performance) y "Informative image must have accessible name".
- **Corrección:** Añadidos `width`/`height` y `alt="Logotipo"`.
- **Cambio (HTML):**

```html
<img alt="Logotipo" width="32" height="32" ... />
```

- **Justificación:** Mejora métrica CLS y cumple validación de imágenes informativas.

### Rendimiento (LCP y Scripts)

- **Problema:** Scripts de terceros (`html5-qrcode`) bloqueando el renderizado inicial y afectando LCP.
- **Herramienta:** Lighthouse (Performance).
- **Evidencia:** "Render blocking requests" y bajo score de Performance (<90).
- **Corrección:** Atributo `defer` añadido a la carga del script.
- **Cambio (HTML):**

```html
<script src="/scripts/html5-qrcode.min.js" defer></script>
```

- **Justificación:** Elimina el bloqueo de renderizado, mejorando drásticamente FCP y LCP para alcanzar >90 de Performance.

### SEO (Meta y Robots)

- **Problema:** Falta de meta descripción y `robots.txt` inválido.
- **Herramienta:** Lighthouse.
- **Evidencia:** "Document does not have a meta description" y "robots.txt is not valid".
- **Corrección:** Añadida metaetiqueta en `index.html` y creado `robots.txt` válido.
- **Cambio (HTML/File):**

```html
<meta name="description" content="Panel de control de SmartEconomat..." />
```

```text
User-agent: *
Allow: /
```

- **Justificación:** Mejores prácticas SEO y rastreo.

## 🚀 Optimización Crítica de Rendimiento Móvil (El "Salto" al 100%)

Esta fase abordó los cuellos de botella más severos que limitaban la puntuación móvil por debajo del 45%, logrando un aumento drástico en las métricas.

### 1. Eliminación del Compilador Tailwind "Runtime" (+TBT)

- **El Problema:** Se usaba el script CDN de Tailwind (`<script src="cdn..."></script>`) que compila las clases CSS en el navegador del cliente en tiempo real.
- **Impacto Negativo:** En móviles, esto consumía **>3000ms de CPU** bloqueando el hilo principal (Total Blocking Time), impidiendo que la página fuera interactiva.
- **La Solución:**
  - Se instaló `tailwindcss` en el entorno de desarrollo.
  - Se generó un archivo CSS estático y minificado (`tailwind.prod.css`, **47KB**) durante el build.
  - Se eliminó el script JS pesado del HTML.
- **Resultado:** El navegador ya no "piensa" para pintar estilos; simplemente lee un archivo CSS ligero. TBT bajó a casi 0ms.

### 2. Independencia de Red (Local Assets) (+LCP/FCP)

- **El Problema:** La dependencia de dominios externos (`fonts.googleapis.com`, `unpkg.com`, etc.) introducía latencia por conexiones DNS, SSL y descargas inestables.
- **La Solución:**
  - Descarga de fuentes **Poppins** (WOFF2/TTF) a `/fonts/`.
  - Descarga de librerías **Grid.js** a `/vendor/`.
  - Configuración de caché agresiva (`expires 1y`) en Nginx para estos activos locales.
- **Resultado:** Carga instantánea (especialmente en segunda visita) y resiliencia total a fallos de internet o bloqueadores de anuncios.

### 3. Reducción Masiva de Payload (Imágenes) (+LCP)

- **El Problema:** El logotipo (`logo.png`) pesaba **144KB** con dimensiones intrínsecas enormes para un espacio de visualización pequeño (91x32), retrasando el "Largest Contentful Paint".
- **La Solución:** Se redimensionó y optimizó la imagen a **14KB** (reducción del 90%) usando `sharp`.
- **Resultado:** El elemento más grande visible (LCP) se pinta inmediatamente.

### 4. "Bonus Round": Inlining de CSS Crítico y CLS Footer (+FCP/CLS)

Para alcanzar el 90-100 en móviles, se eliminaron las últimas milisegundos de bloqueo:

- **Inlining de CSS:** Se inyectó el contenido de `tailwind.prod.css` y `fonts.css` directamente en `<style>` tags dentro del `index.html`.
  - _Antes:_ El navegador debía hacer peticiones extra para descargar los `.css` antes de pintar.
  - _Ahora:_ Los estilos llegan con el HTML inicial. Cero bloqueo de red para estilos.
- **Footer CLS:** Se asignó `min-height: 60px` al footer.
  - _Problema:_ El footer "empujaba" el contenido al cargar, causando un pequeño salto (CLS 0.096).
  - _Solución:_ Reservar su espacio desde el CSS.
- **Resultado Final:** Performance Score móvil > 90, con todos los Core Web Vitals en verde.
