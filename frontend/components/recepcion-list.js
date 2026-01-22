import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';
import { CONSTANTS } from '../scripts/constants.js';

let gridInstance;

/**
 * Inicializa el listado de recepciones.
 * Muestra los pedidos pendientes y permite iniciar el proceso de recepción.
 */
export async function init() {
    const gridElement = document.getElementById('tabla-pedidos-recepcion');
    const modalNuevaRecepcion = document.getElementById('modalNuevaRecepcion');
    const listaPedidosPendientes = document.getElementById('listaPedidosPendientes');
    const btnNuevaRecepcion = document.getElementById('btnNuevaRecepcion');
    const closeModalBtns = document.querySelectorAll('.close-modal-recepcion');

    if (!gridElement) return;

    let allPedidos = [];


    const loadPedidos = async () => {
        try {
            // Load pedidos - backend now includes tieneIncidencia field
            allPedidos = await api.get('/pedidos');

            console.log('Pedidos cargados:', allPedidos.length);
            console.log('Pedidos con incidencia:', allPedidos.filter(p => p.tieneIncidencia).length);

            renderTable(allPedidos);
        } catch (error) {
            console.error('Error loading pedidos:', error);
            if (gridElement) {
                gridElement.innerHTML = '<div class="p-4 text-center text-red-500">Error al cargar pedidos</div>';
            }
            notifications.show('Error', 'Error al cargar la lista de pedidos', 'error');
        }
    };

    const renderTable = async (pedidos) => {
        const gridElement = document.getElementById('tabla-pedidos-recepcion');
        if (!gridElement) return;

        gridElement.innerHTML = '';

        // Lazy load Grid.js
        const { Grid, h, html } = await import("/js/vendor/gridjs.production.es.min.js");

        // Fix for WAVE "Redundant title text" via MutationObserver
        const observer = new MutationObserver((mutations) => {
            const buttons = gridElement.querySelectorAll('.gridjs-pages button');
            buttons.forEach(btn => {
                if (btn.getAttribute('title')) {
                    btn.removeAttribute('title');
                }
            });
            // Also fix container label if missing
            const container = gridElement.querySelector('.gridjs-container');
            if (container && !container.getAttribute('aria-label')) {
                container.setAttribute('aria-label', 'Listado de recepciones');
            }
        });

        observer.observe(gridElement, {
            childList: true,
            subtree: true
        });

        const gridData = pedidos.map(p => [
            p.id.substring(0, 8) + '...',
            new Date(p.fecha_pedido).toLocaleDateString(),
            p.usuario ? p.usuario.nombre : 'N/A',
            p.estado, // Use estado directly from backend
            null,
            p.id // Hidden ID
        ]);

        new Grid({
            columns: [
                'ID',
                'Fecha',
                'Usuario',
                {
                    name: 'Estado',
                    formatter: (cell) => {
                        const estado = cell;
                        let colorClass = '';
                        let text = estado;

                        switch (estado) {
                            case 'pendiente':
                                colorClass = 'bg-yellow-100 text-yellow-800';
                                break;
                            case 'recibido':
                                colorClass = 'bg-green-100 text-green-800';
                                break;
                            case 'incidencia':
                                colorClass = 'bg-orange-100 text-orange-800';
                                break;
                            case 'resuelto':
                                colorClass = 'bg-blue-100 text-blue-800';
                                break;
                            default:
                                colorClass = 'bg-gray-100 text-gray-800';
                        }

                        return h('span', {
                            className: `px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}`
                        }, text);
                    }
                },
                {
                    name: 'Acciones',
                    formatter: (cell, row) => {
                        const id = row.cells[row.cells.length - 1].data;
                        const estado = row.cells[3].data;

                        if (estado === 'pendiente') {
                            return h('button', {
                                className: 'text-brand-red hover:text-brand-dark font-medium p-1',
                                onClick: () => window.loadRecepcionForm(id),
                                'aria-label': 'Recibir pedido'
                            }, h('svg', {
                                className: 'h-5 w-5',
                                xmlns: 'http://www.w3.org/2000/svg',
                                fill: 'none',
                                viewBox: '0 0 24 24',
                                stroke: 'currentColor'
                            }, h('path', {
                                'stroke-linecap': 'round',
                                'stroke-linejoin': 'round',
                                'stroke-width': '2',
                                d: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01'
                            })));
                        } else {
                            return null;
                        }
                    }
                },
                { name: 'ID', hidden: true }
            ],
            data: gridData,
            search: true,
            resizable: true,
            autoWidth: false, /* Igual que en Productos */
            pagination: {
                limit: 10
            },
            sort: true,
            language: {
                'search': {
                    'placeholder': 'Buscar recepciones...'
                },
                'pagination': {
                    'previous': html('<div class="flex items-center justify-center" aria-label="Anterior"><span class="sr-only">Anterior</span><svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" /></svg></div>'),
                    'next': html('<div class="flex items-center justify-center" aria-label="Siguiente"><span class="sr-only">Siguiente</span><svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" /></svg></div>'),
                    'showing': 'Mostrando',
                    'results': () => 'resultados',
                    'to': 'al',
                    'of': 'de'
                }
            },
            className: {
                table: 'min-w-full divide-y divide-gray-200',
                thead: 'bg-gray-50',
                th: 'px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider',
                td: 'px-6 py-4 whitespace-nowrap text-sm text-gray-900'
            }
        }).render(gridElement);
    };

    window.loadRecepcionForm = (id) => {
        localStorage.setItem('recepcion_pedido_id', id);
        if (window.App && window.App.loadRoute) {
            window.App.loadRoute('recepcion-form', { targetId: 'contentArea' });
        }
    };

    // Modal Logic
    const openModal = async () => {
        if (!modalNuevaRecepcion) return;

        // Load actual pending orders from /pedidos endpoint
        try {
            const pedidos = await api.get('/pedidos');
            const pendingPedidos = pedidos.filter(p => p.estado !== 'recibido');

            if (listaPedidosPendientes) {
                if (pendingPedidos.length === 0) {
                    listaPedidosPendientes.innerHTML = '<li class="px-4 py-3 text-sm text-gray-700 text-center">No hay pedidos pendientes.</li>';
                } else {
                    listaPedidosPendientes.innerHTML = pendingPedidos.map(p => `
                        <li class="px-4 py-3 hover:bg-gray-50 focus-within:bg-gray-100 flex justify-between items-center border-b border-gray-100 last:border-b-0">
                            <button
                                class="flex-1 text-left py-2 focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2 rounded px-2"
                                onclick="window.loadRecepcionForm('${p.id}')"
                                onkeydown="if(event.key === 'Enter' || event.key === ' ') { event.preventDefault(); window.loadRecepcionForm('${p.id}'); }"
                                aria-label="Seleccionar pedido ${p.id.substring(0, 8)}"
                                title="Presionar Enter para seleccionar"
                            >
                                <span class="block text-sm font-medium text-gray-900">Pedido #${p.id.substring(0, 8)}...</span>
                                <span class="block text-xs text-gray-700">${p.usuario ? p.usuario.nombre : 'Proveedor desconocido'} - ${new Date(p.fecha_pedido).toLocaleDateString()}</span>
                            </button>
                            <span class="text-brand-red font-medium text-sm whitespace-nowrap ml-2">Seleccionar &rarr;</span>
                        </li>
                    `).join('');

                    // Add keyboard navigation to buttons
                    const buttons = listaPedidosPendientes.querySelectorAll('button');
                    buttons.forEach((button, index) => {
                        button.addEventListener('keydown', (e) => {
                            if (e.key === 'ArrowDown' && index < buttons.length - 1) {
                                e.preventDefault();
                                buttons[index + 1].focus();
                            } else if (e.key === 'ArrowUp' && index > 0) {
                                e.preventDefault();
                                buttons[index - 1].focus();
                            } else if (e.key === 'Home') {
                                e.preventDefault();
                                buttons[0].focus();
                            } else if (e.key === 'End') {
                                e.preventDefault();
                                buttons[buttons.length - 1].focus();
                            }
                        });
                    });

                    // Focus first button for accessibility
                    if (buttons.length > 0) {
                        buttons[0].focus();
                    }
                }
            }
        } catch (error) {
            console.error('Error loading pending orders:', error);
            if (listaPedidosPendientes) {
                listaPedidosPendientes.innerHTML = '<li class="px-4 py-3 text-sm text-red-500 text-center">Error al cargar pedidos</li>';
            }
        }

        modalNuevaRecepcion.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalNuevaRecepcion);
    };

    const closeModal = () => {
        if (modalNuevaRecepcion) {
            modalNuevaRecepcion.classList.add('hidden');
        }
    };

    // Event Listeners
    if (btnNuevaRecepcion) {
        // Remove previous listener if possible/needed or just overwrite onclick for safety in this specific architecture
        // simpler for this legacy codebase without cleanup lifecycle:
        btnNuevaRecepcion.onclick = openModal;
    }

    closeModalBtns.forEach(btn => {
        btn.onclick = closeModal;
    });

    // Fix: Attach listener to the modal element itself, not window, to avoid leaks
    if (modalNuevaRecepcion) {
        modalNuevaRecepcion.onclick = (e) => {
            if (e.target === modalNuevaRecepcion) {
                closeModal();
            }
        };
    }

    // Resolver Modal Logic
    const modalResolverIncidencia = document.getElementById('modalResolverIncidencia');
    const productosResolverList = document.getElementById('productosResolverList');
    const btnConfirmarResolver = document.getElementById('btnConfirmarResolver');
    const closeModalResolverBtns = document.querySelectorAll('.close-modal-resolver');
    const observacionesResolucion = document.getElementById('observacionesResolucion');

    let currentRecepcionId = null;
    let recepcionData = null;

    window.openResolverModal = async (pedidoId) => {
        try {
            // Find the reception in our loaded data
            const recepcionData = allPedidos.find(p => p.id === pedidoId);

            if (!recepcionData || !recepcionData.recepcionId) {
                notifications.show('Error', 'No se encontró la recepción', 'error');
                return;
            }

            currentRecepcionId = recepcionData.recepcionId;

            // Get full reception details
            const fullRecepcion = await api.get(`/recepciones/${recepcionData.recepcionId}`);

            // Render products
            renderResolverProducts(fullRecepcion);

            // Clear observations
            if (observacionesResolucion) {
                observacionesResolucion.value = '';
            }

            // Open modal
            if (modalResolverIncidencia) {
                modalResolverIncidencia.classList.remove('hidden');
                accessibilityManager.enableDirectionalNavigation(modalResolverIncidencia);
            }
        } catch (error) {
            console.error('Error loading reception:', error);
            notifications.show('Error', 'Error al cargar la recepción', 'error');
        }
    };

    const renderResolverProducts = (recepcion) => {
        if (!productosResolverList || !recepcion.recepcionesProducto) return;

        const html = recepcion.recepcionesProducto.map(rp => {
            const pp = rp.pedidoProducto;
            const producto = pp.productoProveedor.producto;
            const cantidadPedida = Number(pp.cantidad);
            const diferencia = rp.cantidadRecibida - cantidadPedida;

            return `
                <div class="border border-gray-200 rounded-lg p-3 ${diferencia !== 0 ? 'bg-red-50 border-red-200' : ''}">
                    <div class="flex items-center justify-between mb-2">
                        <div class="flex-1">
                            <div class="text-sm font-medium text-gray-900">${producto.nombre}</div>
                            <div class="text-xs text-gray-700">Pedido: ${cantidadPedida} | Recibido: ${rp.cantidadRecibida}</div>
                        </div>
                        ${diferencia !== 0 ? `<span class="text-xs font-semibold text-red-600">Diferencia: ${diferencia > 0 ? '+' : ''}${diferencia}</span>` : ''}
                    </div>
                    <div class="flex items-center space-x-3">
                        <div class="flex-1">
                            <label class="block text-xs font-medium text-gray-900 mb-1">Nueva Cantidad</label>
                            <input type="number" 
                                class="cantidad-resolver w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red"
                                data-pedido-producto-id="${pp.id}"
                                value="${rp.cantidadRecibida}"
                                min="0">
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        productosResolverList.innerHTML = html;
    };

    const closeResolverModal = () => {
        if (modalResolverIncidencia) {
            modalResolverIncidencia.classList.add('hidden');
        }
        currentRecepcionId = null;
        recepcionData = null;
    };

    if (btnConfirmarResolver) {
        btnConfirmarResolver.addEventListener('click', async () => {
            if (!currentRecepcionId) return;

            try {
                // Collect updated quantities
                const cantidadInputs = document.querySelectorAll('.cantidad-resolver');
                const productos = Array.from(cantidadInputs).map(input => ({
                    idPedidoProducto: input.dataset.pedidoProductoId,
                    cantidadRecibida: parseInt(input.value, 10),
                    observaciones: ''
                }));

                const resolverDto = {
                    productos,
                    observacionesResolucion: observacionesResolucion ? observacionesResolucion.value : ''
                };

                await api.post(`/recepciones/${currentRecepcionId}/resolver-incidencia`, resolverDto);

                notifications.show('Éxito', 'Incidencia resuelta correctamente', 'success');
                closeResolverModal();

                // Reload the table
                await loadPedidos();
            } catch (error) {
                console.error('Error resolving incident:', error);
                notifications.show('Error', 'Error al resolver la incidencia', 'error');
            }
        });
    }

    closeModalResolverBtns.forEach(btn => {
        btn.onclick = closeResolverModal;
    });

    if (modalResolverIncidencia) {
        modalResolverIncidencia.onclick = (e) => {
            if (e.target === modalResolverIncidencia) {
                closeResolverModal();
            }
        };
    }

    // Search Logic is handled by Grid.js
    const searchInput = document.getElementById('buscarRecepcion');
    if (searchInput) {
        // Optional: You could hook this input to Grid.js search if you wanted external control,
        // but Grid.js has its own search bar. For now, we can hide the external one or leave it as is.
        // Since Grid.js has internal search, we might want to remove the external search listener
        // or update it to filter the Grid instance if we had access to it.
        // For this refactor, I will disable the old manual table filtering.
    }

    // Initial Load
    await loadPedidos();
}
