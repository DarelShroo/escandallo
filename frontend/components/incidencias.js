import { api } from '../scripts/api.js';

/**
 * Inicializa el componente de Incidencias.
 * Carga la lista de incidencias y configura los eventos.
 */
export function init() {
    console.log('Incidencias component loaded');
    loadIncidencias();
    setupEventListeners();
}

async function loadIncidencias() {
    const loadingEl = document.getElementById('incidencias-loading');
    const emptyEl = document.getElementById('incidencias-empty');
    const errorEl = document.getElementById('incidencias-error');
    const listEl = document.getElementById('incidencias-list');
    const statsEl = document.getElementById('incidencias-stats');

    try {
        const incidencias = await api.get('/recepciones/incidencias');
        console.log('Incidencias received:', incidencias);

        // Hide loading
        loadingEl.classList.add('hidden');

        if (!incidencias || incidencias.length === 0) {
            emptyEl.classList.remove('hidden');
            return;
        }

        // Show stats
        renderStats(incidencias, statsEl);

        // Show list
        renderIncidencias(incidencias, listEl);
        listEl.classList.remove('hidden');

    } catch (error) {
        console.error('Error loading incidencias:', error);
        loadingEl.classList.add('hidden');
        errorEl.classList.remove('hidden');
        document.getElementById('incidencias-error-message').textContent = error.message;
    }
}

function renderStats(incidencias, container) {
    const totalProductos = incidencias.reduce((sum, inc) => sum + inc.productos.length, 0);
    const productosConDiferencia = incidencias.reduce((sum, inc) => {
        return sum + inc.productos.filter(p => p.diferencia !== 0).length;
    }, 0);

    container.innerHTML = `
        <div class="bg-red-50 rounded-lg px-4 py-2 border border-red-200">
            <div class="text-xs text-red-700 font-medium">Total Incidencias</div>
            <div class="text-2xl font-bold text-red-800">${incidencias.length}</div>
        </div>
        <div class="bg-orange-50 rounded-lg px-4 py-2 border border-orange-200">
            <div class="text-xs text-orange-800 font-medium">Productos Afectados</div>
            <div class="text-2xl font-bold text-orange-800">${productosConDiferencia}</div>
        </div>
    `;
}

function renderIncidencias(incidencias, container) {
    const html = incidencias.map(incidencia => {
        const fecha = new Date(incidencia.fechaRecepcion).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const productosHtml = incidencia.productos.map(producto => {
            const diferencia = producto.diferencia;
            const porcentaje = ((diferencia / producto.cantidadPedida) * 100).toFixed(1);
            const isDiferencia = diferencia !== 0;

            // Debug: log the pathImg value
            console.log('Producto:', producto.producto.nombre, 'pathImg:', producto.producto.pathImg, 'type:', typeof producto.producto.pathImg);

            let badgeClass = 'bg-green-100 text-green-800';
            let badgeText = 'Completo';
            let badgeIcon = '✓';

            if (diferencia < 0) {
                badgeClass = 'bg-red-100 text-red-800';
                badgeText = 'Faltante';
                badgeIcon = '⚠';
            } else if (diferencia > 0) {
                badgeClass = 'bg-blue-100 text-blue-800';
                badgeText = 'Excedente';
                badgeIcon = '↑';
            }

            return `
                <tr class="${isDiferencia ? 'bg-red-50' : ''}">
                    <!-- Mobile Card View (Hidden on Desktop) -->
                    <td colspan="6" class="md:hidden px-4 py-4">
                        <div class="space-y-3">
                            <!-- Product Info -->
                            <div class="flex items-start space-x-3">
                                ${producto.producto.pathImg && producto.producto.pathImg !== null && producto.producto.pathImg.length > 0 ?
                    `<img src="${api.baseUrl}/${producto.producto.pathImg}" alt="${producto.producto.nombre}" class="h-12 w-12 flex-shrink-0 rounded object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="h-12 w-12 flex-shrink-0 rounded bg-gray-200 items-center justify-center" style="display:none;"><svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg></div>` :
                    `<div class="h-12 w-12 flex-shrink-0 rounded bg-gray-200 flex items-center justify-center">
                                        <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    </div>`
                }
                                <div class="flex-1 min-w-0">
                                    <div class="text-sm font-medium text-gray-900">${producto.producto.nombre}</div>
                                    <div class="text-xs text-gray-900 mb-4">${producto.proveedor.nombre}</div>
                                </div>
                                <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${badgeClass}">
                                    ${badgeIcon} ${badgeText}
                                </span>
                            </div>
                            
                            <!-- Quantities Grid -->
                            <div class="grid grid-cols-3 gap-3 text-center">
                                <div class="bg-gray-50 rounded-lg p-2">
                                    <div class="text-xs text-gray-900 font-medium">Pedido</div>
                                    <div class="text-base font-semibold text-gray-900 mt-1">${producto.cantidadPedida}</div>
                                </div>
                                <div class="bg-gray-50 rounded-lg p-2">
                                    <div class="text-xs text-gray-900 font-medium">Recibido</div>
                                    <div class="text-base font-semibold ${isDiferencia ? 'text-red-600' : 'text-gray-900'} mt-1">${producto.cantidadRecibida}</div>
                                </div>
                                <div class="bg-gray-50 rounded-lg p-2">
                                    <div class="text-xs text-gray-900 font-medium">Diferencia</div>
                                    <div class="text-base font-bold ${diferencia < 0 ? 'text-red-700' : diferencia > 0 ? 'text-blue-700' : 'text-green-700'} mt-1">
                                        ${diferencia > 0 ? '+' : ''}${diferencia}
                                        ${isDiferencia ? `<div class="text-xs">(${porcentaje}%)</div>` : ''}
                                    </div>
                                </div>
                            </div>
                            
                            <!-- Observations -->
                            ${producto.observaciones ? `
                                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-2">
                                    <div class="text-xs font-medium text-yellow-800">Observaciones:</div>
                                    <div class="text-xs text-yellow-800 mt-1">${producto.observaciones}</div>
                                </div>
                            ` : ''}
                        </div>
                    </td>
                    
                    <!-- Desktop Table View (Hidden on Mobile) -->
                    <td class="hidden md:table-cell px-4 py-3" style="width: 35%; min-width: 250px;">
                        <div class="flex items-center space-x-3">
                            ${producto.producto.pathImg && producto.producto.pathImg !== null && producto.producto.pathImg.length > 0 ?
                    `<img src="${api.baseUrl}/${producto.producto.pathImg}" alt="${producto.producto.nombre}" class="h-10 w-10 flex-shrink-0 rounded object-cover" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"><div class="h-10 w-10 flex-shrink-0 rounded bg-gray-200 items-center justify-center" style="display:none;"><svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg></div>` :
                    `<div class="h-10 w-10 flex-shrink-0 rounded bg-gray-200 flex items-center justify-center">
                                        <svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    </div>`
                }
                            <div class="flex-1 min-w-0 pr-4">
                                <div class="text-sm font-medium text-gray-900 break-words leading-tight">${producto.producto.nombre}</div>
                                <div class="text-xs text-gray-900 mt-1 break-words leading-tight">${producto.proveedor.nombre}</div>
                            </div>
                        </div>
                    </td>
                    <td class="hidden md:table-cell px-4 py-3 text-center whitespace-nowrap" style="width: 80px;">
                        <span class="text-sm font-medium text-gray-900">${producto.cantidadPedida}</span>
                    </td>
                    <td class="hidden md:table-cell px-4 py-3 text-center whitespace-nowrap" style="width: 80px;">
                        <span class="text-sm font-medium ${isDiferencia ? 'text-red-700' : 'text-gray-900'}">${producto.cantidadRecibida}</span>
                    </td>
                    <td class="hidden md:table-cell px-4 py-3 text-center whitespace-nowrap" style="width: 100px;">
                        <span class="text-sm font-bold ${diferencia < 0 ? 'text-red-700' : diferencia > 0 ? 'text-blue-700' : 'text-green-700'}">
                            ${diferencia > 0 ? '+' : ''}${diferencia}
                            ${isDiferencia ? `<span class="text-xs block">(${porcentaje}%)</span>` : ''}
                        </span>
                    </td>
                    <td class="hidden md:table-cell px-4 py-3 text-center whitespace-nowrap" style="width: 100px;">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}">
                            ${badgeIcon} ${badgeText}
                        </span>
                    </td>
                    <td class="hidden md:table-cell px-4 py-3">
                        <span class="text-xs text-gray-900 ${producto.observaciones ? '' : 'text-center block'}">${producto.observaciones || '-'}</span>
                    </td>
                </tr>
            `;
        }).join('');

        return `
            <div class="bg-white rounded-lg shadow overflow-hidden border-l-4 border-red-500">
                <!-- Header -->
                <div class="bg-gray-50 px-6 py-4 border-b border-gray-200">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-4">
                            <div>
                                <h2 class="text-lg font-semibold text-gray-900">Recepción #${incidencia.id}</h2>
                                <p class="text-sm text-gray-900">Pedido: ${incidencia.pedido.id}</p>
                            </div>
                            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                ⚠ Incidencia
                            </span>
                        </div>
                        <div class="text-right">
                            <div class="text-sm font-medium text-gray-900">${fecha}</div>
                            <div class="text-xs text-gray-900">Recepcionado por: ${incidencia.usuario.nombre}</div>
                        </div>
                    </div>
                    ${incidencia.observaciones ? `
                        <div class="mt-3 bg-yellow-50 border border-yellow-200 rounded-md p-3">
                            <div class="flex">
                                <svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                                </svg>
                                <div class="ml-3">
                                    <p class="text-sm text-yellow-800"><strong>Observaciones:</strong> ${incidencia.observaciones}</p>
                                </div>
                            </div>
                        </div>
                    ` : ''}
                </div>

                <!-- Products Table -->
                <div class="overflow-x-auto" tabindex="0" role="region" aria-label="Tabla de productos de incidencia #${incidencia.id}">
                    <table class="min-w-full divide-y divide-gray-200">
                        <caption class="sr-only">Detalle de productos de la incidencia #${incidencia.id}</caption>
                        <thead class="hidden md:table-header-group bg-gray-100">
                            <tr>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider" style="width: 35%; min-width: 250px;">Producto</th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-900 uppercase tracking-wider" style="width: 80px;">Pedido</th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-900 uppercase tracking-wider" style="width: 80px;">Recibido</th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-900 uppercase tracking-wider" style="width: 100px;">Diferencia</th>
                                <th class="px-4 py-3 text-center text-xs font-medium text-gray-900 uppercase tracking-wider" style="width: 100px;">Estado</th>
                                <th class="px-4 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider">Observaciones</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            ${productosHtml}
                        </tbody>
                    </table>
                </div>

                <!-- Footer with Pedido Info and Resolver Button -->
                <div class="bg-gray-50 px-6 py-3 border-t border-gray-200">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center text-xs text-gray-900">
                            <div>
                                <span class="font-medium">Pedido realizado por:</span> ${incidencia.pedido.usuario.nombre}
                                <span class="mx-2">•</span>
                                <span class="font-medium">Fecha pedido:</span> ${new Date(incidencia.pedido.fecha_pedido).toLocaleDateString('es-ES')}
                            </div>
                            <span class="mx-3">•</span>
                            <div>
                                <span class="font-medium">Estado:</span> 
                                <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${incidencia.pedido.estado === 'recibido' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                                    ${incidencia.pedido.estado}
                                </span>
                            </div>
                        </div>
                        <button 
                            class="resolver-incidencia-btn inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-brand-dark hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red"
                            style="background-color: #b32e25; color: white;"
                            data-recepcion-id="${incidencia.id}"
                            aria-label="Resolver incidencia">
                            <svg class="-ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Resolver Incidencia
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = html;

    // Add event listeners to resolver buttons
    const resolverButtons = container.querySelectorAll('.resolver-incidencia-btn');
    resolverButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const recepcionId = btn.dataset.recepcionId;
            openResolverModal(recepcionId);
        });
    });
}

// Resolver Modal Functions
import { notifications } from './notification.js';

let currentRecepcionId = null;
let recepcionData = null;

async function openResolverModal(recepcionId) {
    try {
        currentRecepcionId = recepcionId;

        // Get full reception details
        recepcionData = await api.get(`/recepciones/${recepcionId}`);

        // Render products in modal
        renderResolverProducts(recepcionData);

        // Clear observations
        const observacionesResolucion = document.getElementById('observacionesResolucion');
        if (observacionesResolucion) {
            observacionesResolucion.value = '';
        }

        // Open modal
        const modal = document.getElementById('modalResolverIncidencia');
        if (modal) {
            modal.classList.remove('hidden');
        }
    } catch (error) {
        console.error('Error loading reception:', error);
        notifications.show('Error', 'Error al cargar la recepción', 'error');
    }
}

function renderResolverProducts(recepcion) {
    const productosResolverList = document.getElementById('productosResolverList');
    if (!productosResolverList || !recepcion.recepcionesProducto) return;

    const html = recepcion.recepcionesProducto.map(rp => {
        const pp = rp.pedidoProducto;
        const producto = pp.productoProveedor.producto;
        const cantidadPedida = Number(pp.cantidad);
        const diferencia = rp.cantidadRecibida - cantidadPedida;
        const hasIncidencia = diferencia !== 0;

        return `
            <div class="border border-gray-200 rounded-lg p-3 ${hasIncidencia ? 'bg-red-50 border-red-200' : 'bg-gray-50'}">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex-1">
                        <div class="text-sm font-medium text-gray-900">${producto.nombre}</div>
                        <div class="text-xs text-gray-900">Pedido: ${cantidadPedida} | Recibido: ${rp.cantidadRecibida}</div>
                    </div>
                    ${hasIncidencia ? `<span class="text-xs font-semibold text-red-700">Diferencia: ${diferencia > 0 ? '+' : ''}${diferencia}</span>` : '<span class="text-xs font-semibold text-green-700">✓ Completo</span>'}
                </div>
                <div class="flex items-center space-x-3">
                    <div class="flex-1">
                        <label class="block text-xs font-medium text-gray-900 mb-1">Nueva Cantidad</label>
                        <input type="number" 
                            class="cantidad-resolver w-full border border-gray-300 rounded-md shadow-sm py-1 px-2 text-sm focus:outline-none focus:ring-brand-red focus:border-brand-red ${!hasIncidencia ? 'bg-gray-100 cursor-not-allowed' : ''}"
                            data-pedido-producto-id="${pp.id}"
                            data-has-incidencia="${hasIncidencia}"
                            value="${rp.cantidadRecibida}"
                            min="0"
                            ${!hasIncidencia ? 'disabled readonly' : ''}>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    productosResolverList.innerHTML = html;
}

function closeResolverModal() {
    const modal = document.getElementById('modalResolverIncidencia');
    if (modal) {
        modal.classList.add('hidden');
    }

    // Clear the modal content
    const productosResolverList = document.getElementById('productosResolverList');
    if (productosResolverList) {
        productosResolverList.innerHTML = '';
    }

    const observacionesResolucion = document.getElementById('observacionesResolucion');
    if (observacionesResolucion) {
        observacionesResolucion.value = '';
    }

    // Reset state
    currentRecepcionId = null;
    recepcionData = null;
}

// Setup event listeners
setupEventListeners();


function setupEventListeners() {
    const btnConfirmarResolver = document.getElementById('btnConfirmarResolver');
    const closeModalResolverBtns = document.querySelectorAll('.close-modal-resolver');
    const modalResolverIncidencia = document.getElementById('modalResolverIncidencia');
    const observacionesResolucion = document.getElementById('observacionesResolucion');

    if (btnConfirmarResolver) {
        // Remove existing listeners to avoid duplicates if init is called multiple times
        const newBtn = btnConfirmarResolver.cloneNode(true);
        btnConfirmarResolver.parentNode.replaceChild(newBtn, btnConfirmarResolver);

        newBtn.addEventListener('click', async () => {
            if (!currentRecepcionId) return;

            try {
                // Collect updated quantities - include ALL products (backend needs all)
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

                console.log('Resolving incident with data:', resolverDto);
                await api.post(`/recepciones/${currentRecepcionId}/resolver-incidencia`, resolverDto);

                notifications.show('Éxito', 'Incidencia resuelta correctamente', 'success');
                closeResolverModal();

                // Reload the entire view
                if (window.App && window.App.loadRoute) {
                    window.App.loadRoute('incidencias', { targetId: 'contentArea' });
                } else {
                    loadIncidencias();
                }
            } catch (error) {
                console.error('Error resolving incident:', error);
                const errorMessage = error.response?.data?.message || error.message || 'Error al resolver la incidencia';
                notifications.show('Error', errorMessage, 'error');
            }
        });
    }

    closeModalResolverBtns.forEach(btn => {
        // Clone to remove listeners
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', closeResolverModal);
    });

    if (modalResolverIncidencia) {
        // For window click, we can't easily remove anonymous listeners, but checking target is safe
        window.onclick = (e) => {
            if (e.target === modalResolverIncidencia) {
                closeResolverModal();
            }
        };
    }
}

