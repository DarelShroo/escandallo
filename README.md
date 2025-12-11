# Kitchen Management / Escandallo

## Descripción del Proyecto
Este proyecto es una aplicación para la gestión de cocina y escandallo, diseñada para optimizar el control de inventario, recetas y pedidos.

## Configuración y Despliegue

### Requisitos Previos
- Docker
- Docker Compose

### Pasos para levantar el proyecto

1.  **Clonar el repositorio** (si no lo has hecho ya).
2.  **Configurar variables de entorno**:
    Copia el archivo de ejemplo y ajústalo según tus necesidades.
    ```bash
    cp .env.example .env
    ```
3.  **Levantar los contenedores**:
    ```bash
    docker-compose up --build
    ```
4.  **Acceder a la aplicación**:
    - Frontend: `http://localhost:8081` (o el puerto configurado en `FRONTEND_PORT`)
    - Backend: `http://localhost:3000` (o el puerto configurado en `BACKEND_PORT`)

---

# Arquitectura Frontend y Análisis Técnico Exhaustivo

Este documento detalla la arquitectura técnica del frontend, construida sobre **Vanilla JavaScript** (ES6+) sin dependencias de frameworks reactivos (como React o Vue). La arquitectura implementa patrones avanzados de SPA (Single Page Application) manualmente para garantizar rendimiento y control total.

## 1. Núcleo del Sistema: Router Personalizado (`router/router.js`)

El router es el componente más complejo y vital del sistema. No solo maneja la navegación, sino que actúa como un orquestador de recursos.

### Mecanismo de Carga Paralela y Lazy Loading
A diferencia de routers tradicionales que cargan todo el bundle al inicio, este router implementa una estrategia de carga bajo demanda:

1.  **Resolución de Ruta**: Al navegar, el router busca la configuración en `routes.js`.
2.  **Carga Paralela (Performance)**: Inicia la descarga de la plantilla HTML (`fetch`) y los estilos CSS (`link tags`) simultáneamente. El renderizado se bloquea hasta que *ambos* recursos están listos para evitar el "Flash of Unstyled Content" (FOUC).
3.  **Inyección de Dependencias (JS)**: Una vez renderizado el HTML, utiliza `import()` dinámico para cargar el módulo JavaScript asociado (ej. `components/productos.js`).
4.  **Ciclo de Vida (`init`)**: El router busca y ejecuta automáticamente la función exportada `init()` del módulo cargado. Este es el "constructor" del componente.

### Estrategia de "Layout Hydration" (Layouts Anidados)
El router maneja inteligentemente los layouts anidados. Si un usuario accede directamente a una ruta interna (ej. `/productos`) que requiere renderizarse dentro del `contentArea` del layout principal (`main`), pero este no existe:
1.  Detecta la ausencia del contenedor padre.
2.  Carga recursivamente la ruta `main` primero.
3.  Una vez el layout principal está listo, inyecta la vista de `productos` en su lugar.

### Sistema de Guards (Protección)
Implementa middleware de seguridad antes de resolver la navegación:
*   **Auth Guard**: Verifica `window.isAuthenticated` (basado en la presencia de token en localStorage).
*   **Role Guard**: Decodifica el payload del JWT (base64) en el cliente para verificar roles (ej. restringir acceso a `/usuarios` solo a `admin`).

## 2. Patrón de Componentes y Ciclo de Vida

La aplicación sigue un patrón de **Módulos ES6 con Singleton de Estado Local**.

### Estructura de un Componente
Cada "página" es un módulo aislado que exporta una función `init`.
```javascript
// Estado Local (Privado al módulo)
let productos = [];

export function init() {
    // 1. Inicialización de referencias DOM
    const btn = document.getElementById('btn');
    
    // 2. Carga de datos iniciales
    loadData();
    
    // 3. Configuración de Event Listeners
    setupEvents();
}
```

### Gestión de Memoria y Eventos
Dado que no hay un framework que maneje el "unmount", los componentes implementan estrategias manuales de limpieza.
*   **Clonación de Nodos**: En componentes complejos como `incidencias.js`, se utiliza `element.cloneNode(true)` para reemplazar elementos del DOM. Esto elimina automáticamente todos los *event listeners* anteriores, previniendo duplicidad de eventos y fugas de memoria al recargar el componente.

## 3. Capa de Datos y Comunicación (`scripts/api.js`)

Se utiliza un patrón **Singleton** para el cliente HTTP, centralizando toda la lógica de red.

*   **Interceptors Automáticos**:
    *   **Request**: Inyecta automáticamente el header `Authorization: Bearer <token>` leyendo del localStorage.
    *   **Response**: Centraliza el manejo de errores (401, 403, 500), lanzando excepciones estandarizadas que los componentes pueden capturar en bloques `try/catch`.
*   **Abstracción**: Provee métodos `get`, `post`, `put`, `delete` que simplifican la API de `fetch` nativa.

## 4. Gestión de Estado

La aplicación utiliza una estrategia de gestión de estado híbrida:

1.  **Estado Global Efímero**: `window.App` mantiene la instancia del router y el estado de autenticación básico.
2.  **Estado Global Persistente**: `localStorage` se utiliza para el token JWT y datos de sesión crítica.
3.  **Estado Local de Componente**: Cada módulo JS mantiene su propio estado (listas de productos, filtros, etc.) en variables dentro del scope del módulo. Al recargar la ruta, el módulo se re-ejecuta y el estado se reinicia (o se preserva si el módulo ya estaba cargado en memoria, dependiendo de la implementación específica del navegador del caché de módulos ES).

## 5. Seguridad

*   **JWT Storage**: El token se almacena en `localStorage`. Aunque vulnerable a XSS, se mitiga mediante la validación estricta de inputs y el uso de APIs seguras.
*   **Validación de Roles en Cliente**: La UI se adapta (oculta botones/menús) decodificando el JWT, pero la seguridad real reside en el backend.

## 6. Tecnologías Auxiliares
*   **Grid.js**: Utilizado para tablas de datos avanzadas con búsqueda y paginación local.
*   **Tailwind CSS**: Utilizado para el estilizado, cargado dinámicamente por rutas.
*   **Heroicons**: Iconografía SVG inline.

## 7. Librerías y Servicios Externos

La aplicación minimiza el uso de dependencias externas, pero integra servicios clave para funcionalidades específicas:

### A. Open Food Facts API
Utilizada en el módulo de **Productos** (`components/productos.js`) para autocompletar información al escanear o ingresar un código de barras.
*   **Endpoint**: `https://world.openfoodfacts.org/api/v0/product/{barcode}.json`
*   **Funcionamiento**:
    1.  El usuario ingresa un código EAN/13.
    2.  El sistema consulta la API pública de Open Food Facts.
    3.  Si se encuentra, se autocompletan campos como: Nombre, Marca, Categoría (mapeada a categorías internas), Cantidad e Imagen.
    4.  **Gestión de Imágenes**: Si el producto tiene imagen en OFF, se utiliza la URL externa para la previsualización. Al guardar, el backend descargará y almacenará la imagen localmente (si así está implementado) o guardará la referencia.

### B. Librerías de Terceros (Frontend)
*   **Grid.js**: Utilizado para renderizar tablas interactivas con búsqueda y paginación (ej. en Inventario). Se carga vía CDN o localmente según el caso.
*   **Tailwind CSS**: Framework de utilidad para el diseño, cargado vía CDN para desarrollo rápido.
*   **HTML5-QRCode**: Librería para el escaneo de códigos de barras utilizando la cámara del dispositivo (integrada en módulos de escaneo).
*   **Heroicons**: Colección de iconos SVG utilizados directamente en el HTML para evitar peticiones extra.
