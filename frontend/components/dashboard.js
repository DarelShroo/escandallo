import { api } from '../scripts/api.js';

/**
 * Inicializa el componente del Dashboard.
 * Carga estadísticas y actividad reciente.
 */
export function init() {
    console.log('Dashboard component loaded');

    const dashboardActivityList = document.getElementById('dashboard-activity-list');
    const dashboardRecetasCount = document.getElementById('dashboardRecetasCount');
    const dashboardProductosCount = document.getElementById('dashboardProductosCount');
    const dashboardPedidosPendientesCount = document.getElementById('dashboardPedidosPendientesCount');

    const loadDashboardStats = async () => {
        try {
            // Fetch products count
            if (dashboardProductosCount) {
                const productos = await api.get('/productos');
                dashboardProductosCount.textContent = productos.length;
            }

            // Fetch recipes count
            if (dashboardRecetasCount) {
                const recipes = await api.get('/recetas');
                dashboardRecetasCount.textContent = recipes.length;
            }

            // Fetch pending orders count
            if (dashboardPedidosPendientesCount) {
                const pedidos = await api.get('/pedidos');
                const pendientes = pedidos.filter(p => p.estado === 'pendiente');
                dashboardPedidosPendientesCount.textContent = pendientes.length;
            }

            // Fetch recent activity
            if (dashboardActivityList) {
                // Show loading state
                dashboardActivityList.innerHTML = `
                    <li>
                        <div class="px-4 py-8 sm:px-6 text-center">
                            <svg class="animate-spin h-8 w-8 mx-auto text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <p class="mt-2 text-sm text-gray-500">Cargando actividad...</p>
                        </div>
                    </li>
                `;

                console.log('Fetching movimientos...');
                const movimientos = await api.get('/movimientos');
                console.log('Movimientos received:', movimientos);
                console.log('Number of movimientos:', movimientos?.length || 0);
                renderActivityList(movimientos?.slice(0, 10) || []); // Show last 10 items
            }
        } catch (error) {
            console.error('Error loading dashboard stats:', error);
            if (dashboardActivityList) {
                dashboardActivityList.innerHTML = `
                    <li>
                        <div class="px-4 py-8 sm:px-6 text-center">
                            <svg class="mx-auto h-12 w-12 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <p class="mt-2 text-sm font-medium text-red-600">Error cargando actividad</p>
                            <p class="mt-1 text-xs text-gray-500">${error.message}</p>
                        </div>
                    </li>
                `;
            }
        }
    };

    const renderActivityList = (movimientos) => {
        console.log('Rendering activity list with', movimientos?.length || 0, 'items');

        if (!movimientos || movimientos.length === 0) {
            dashboardActivityList.innerHTML = `
                <li>
                    <div class="px-4 py-12 sm:px-6 text-center">
                        <svg class="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <p class="mt-4 text-base font-medium text-gray-900">No hay actividad reciente</p>
                        <p class="mt-1 text-sm text-gray-500">Los movimientos de los usuarios aparecerán aquí</p>
                    </div>
                </li>
            `;
            console.log('Displayed empty state message');
            return;
        }

        const html = movimientos.map(mov => {
            // Defensive date formatting
            let date = 'Fecha desconocida';
            try {
                if (mov.fecha) {
                    date = new Date(mov.fecha).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });
                }
            } catch (e) {
                console.warn('Error formatting date:', e);
            }

            const typeConfig = getTypeConfig(mov.tipo);
            const entityIcon = getEntityIcon(mov.entidad);

            // Defensive user data extraction
            const username = mov.usuario?.username || mov.usuario?.nombre || 'Usuario desconocido';
            const description = mov.descripcion || 'Movimiento sin descripción';

            return `
                <li class="hover:bg-gray-50 transition-colors duration-150">
                    <div class="px-4 py-4 sm:px-6">
                        <div class="flex items-start space-x-3">
                            <!-- Icon Circle -->
                            <div class="flex-shrink-0">
                                <div class="h-10 w-10 rounded-full ${typeConfig.bgClass} flex items-center justify-center">
                                    ${typeConfig.icon}
                                </div>
                            </div>
                            
                            <!-- Content -->
                            <div class="flex-1 min-w-0">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center space-x-2">
                                        ${entityIcon}
                                        <p class="text-sm font-medium text-gray-900 truncate">
                                            ${description}
                                        </p>
                                    </div>
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeConfig.badgeClass}">
                                        ${typeConfig.label}
                                    </span>
                                </div>
                                
                                <div class="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                                    <div class="flex items-center">
                                        <svg class="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
                                        </svg>
                                        <span>${username}</span>
                                    </div>
                                    <div class="flex items-center">
                                        <svg class="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                                        </svg>
                                        <span>${date}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </li>
            `;
        }).join('');

        dashboardActivityList.innerHTML = html;
        console.log('Activity list rendered successfully');
    };

    const getTypeConfig = (type) => {
        const normalizedType = type?.toLowerCase();
        switch (normalizedType) {
            case 'creacion':
                return {
                    label: 'Creación',
                    badgeClass: 'bg-green-100 text-green-800',
                    bgClass: 'bg-green-100',
                    icon: `<svg class="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>`
                };
            case 'actualizacion':
                return {
                    label: 'Actualización',
                    badgeClass: 'bg-blue-100 text-blue-800',
                    bgClass: 'bg-blue-100',
                    icon: `<svg class="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>`
                };
            case 'eliminacion':
                return {
                    label: 'Eliminación',
                    badgeClass: 'bg-red-100 text-red-800',
                    bgClass: 'bg-red-100',
                    icon: `<svg class="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>`
                };
            default:
                return {
                    label: type || 'Desconocido',
                    badgeClass: 'bg-gray-100 text-gray-800',
                    bgClass: 'bg-gray-100',
                    icon: `<svg class="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>`
                };
        }
    };

    const getEntityIcon = (entidad) => {
        const icons = {
            'Producto': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>`,
            'Pedido': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>`,
            'Recepcion': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>`,
            'Usuario': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>`,
            'Proveedor': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>`,
            'Inventario': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>`,
            'ProductoProveedor': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>`,
            'Receta': `<svg class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>`
        };
        return icons[entidad] || icons['Producto'];
    };

    loadDashboardStats();
}
