# Fase 1 – Auditoría inicial de accesibilidad

## Objetivo

“Conocer el estado real del proyecto en materia de accesibilidad antes de aplicar cualquier mejora.”

## Trabajo técnico realizado

Se ha llevado a cabo una auditoría técnica exhaustiva sobre el estado actual de la aplicación **SmartEconomat**. El análisis se ha centrado en identificar barreras de acceso y conformidad con las pautas **WCAG 2.2**, sin aplicar correcciones en esta fase.

La evaluación ha combinado análisis estático de código y simulaciones de navegación con herramientas de inspección, abarcando las siguientes secciones críticas:

- **Página principal e Inicio de Sesión (Login)**: Punto de entrada a la aplicación.
- **Gestión de Productos**: Tablas de datos, formularios modales y cargas de imágenes.
- **Proveedores y Pedidos**: Flujos transaccionales y de gestión de inventario.

### Herramientas y Metodología

Se han empleado las siguientes utilidades para la detección de errores:

1.  **Lighthouse (Chrome)**: Para la evaluación general de rendimiento y mejores prácticas de accesibilidad.
2.  **WAVE (Web Accessibility Evaluation Tool)**: Para la identificación visual de errores semánticos y de estructura.
3.  **Axe DevTools**: Para el análisis profundo de violaciones de estándares ARIA y color.
4.  **Inspección Manual de Código**: Revisión de las plantillas HTML (`frontend/templates`) para detectar faltas de atributos y errores estructurales no detectables automáticamente.

Las evidencias visuales y capturas de pantalla generadas durante el proceso se han referenciado en la carpeta `screenshots/` del proyecto.

## Documentación de resultados

## Documentación de resultados

El análisis arquitectónico y de código fuente identifica cinco focos principales de exclusión técnica:

1.  **Arquitectura SPA (Router)**: El sistema de navegación basado en reemplazo de `innerHTML` es "silencioso" para tecnologías de asistencia. No comunica cambios de vista (ausencia de `aria-live`) ni gestiona el movimiento del foco (`focus management`), provocando desorientación total en usuarios invidentes.
2.  **Navegación (Sidebar)**: Los enlaces del menú principal son **inaccesibles**. El uso de `display: none` (`.hidden`) para ocultar las etiquetas de texto los elimina del árbol de accesibilidad, dejando botones vacíos o redundantes.
3.  **Interactividad (Modales)**: Los diálogos emergentes carecen de confinamiento de foco ("focus trap") y atributos semánticos (`role="dialog"`), permitiendo la interacción errónea con el contenido de fondo inerte.
4.  **Formularios y Tablas**: Predomino de inputs sin asociación explícita `label-for` en formularios dinámicos y tablas de datos desprovistas de atributos de ámbito (`scope`), impidiendo la navegación estructural.
5.  **Diseño (UI/UX)**: Contraste insuficiente generalizado en textos secundarios (<3:1) y falta de indicadores de foco visibles para navegación por teclado, violando los principios básicos de percepción y operación.

---

### Tabla Resumen de Incidencias

| Nivel       | Componente   | Hallariazgo Técnico                                              | Impacto (WCAG 2.2)  | Evidencia Visual                                  |
| :---------- | :----------- | :--------------------------------------------------------------- | :------------------ | :------------------------------------------------ |
| **Crítico** | `router.js`  | **Navegación Silenciosa**. SPA sin gestión de foco ni avisos.    | Operable / 2.1.1    | Análisis de Código                                |
| **Crítico** | `sidebar`    | **Enlaces sin nombre accesible** (`display: none`).              | Perceptible / 4.1.2 | ![Dashboard Menú](screenshots/dashboard.png)      |
| **Alta**    | `modal.js`   | **Fuga de foco (No Focus Trap)**.                                | Operable / 2.1.2    | Auditoría Manual                                  |
| **Media**   | `login.html` | **Etiquetas ocultas**. Uso de `sr-only` sin persistencia visual. | Perceptible / 3.3.2 | ![Formulario Login](screenshots/login_form.png)   |
| **Media**   | `global`     | **Contraste insuficiente**. Textos en gris claro.                | Perceptible / 1.4.3 | ![Contraste Dashboard](screenshots/dashboard.png) |
| **Baja**    | `assets`     | **SVGs sin atributos ARIA**. Ruido en lectores.                  | Perceptible / 1.1.1 | ![Iconos SVG](screenshots/productos_svg.png)      |

### Síntesis Técnica

La auditoría revela que el proyecto carece de una capa base de accesibilidad. La arquitectura SPA actual impide mecánicamente el uso por personas ciegas (navegación silenciosa) y la implementación visual (sidebar vacío para lectores de pantalla) bloquea la navegación básica. Se requiere una refactorización arquitectónica del `Router` y el componente `Sidebar`, no solo correcciones cosméticas.

## Anexo: Evidencias Visuales Adicionales

Se adjuntan capturas adicionales de secciones verificadas durante la navegación, donde se aprecian patrones repetidos de bajo contraste y falta de estructura semántica visible en tablas y menús.

### Dashboard (Vista General)

![Estado inicial del Dashboard](screenshots/dashboard.png)
_Observación: Elementos de navegación y widgets con contraste variable._

### Gestión de Pedidos

![Listado de Pedidos](screenshots/pedidos.png)
_Observación: Tablas complejas que requieren revisión de cabeceras (`<th>`) y atributos `scope` para lectores de pantalla._

### Gestión de Proveedores

![Listado de Proveedores](screenshots/proveedores.png)
_Observación: Botones de acción (editar/borrar) que podrían requerir etiquetas `aria-label` descriptivas si solo usan iconos._
