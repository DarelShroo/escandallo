import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';
import { showConfirm } from './confirm-modal.js';
import { CONSTANTS } from '../scripts/constants.js';

/**
 * Inicializa el componente de Pedidos.
 * Gestiona la creación, listado y eliminación de pedidos.
 */
export function init() {
    console.log('Pedidos component initialized');

    // State
    let pedidos = [];
    let proveedores = [];
    let allProductoProveedores = [];
    let currentProviderProducts = [];

    // DOM Elements
    const tablaPedidos = document.getElementById('tablaPedidos');
    const btnNuevoPedido = document.getElementById('btnNuevoPedido');
    const modalPedido = document.getElementById('modalPedido');
    const formPedido = document.getElementById('formPedido');
    const closeModalBtn = document.querySelector('.close-modal');
    const selectProveedor = document.getElementById('selectProveedor');
    const listaProductosPedido = document.getElementById('listaProductosPedido');
    const btnAddProductoRow = document.getElementById('btnAddProductoRow');
    const totalCosteSpan = document.getElementById('totalCoste');
    const fechaEntregaInput = document.getElementById('fechaEntrega');
    const searchInput = document.getElementById('buscarPedido');

    console.log('Pedidos Elements found:', {
        tablaPedidos: !!tablaPedidos,
        btnNuevoPedido: !!btnNuevoPedido,
        modalPedido: !!modalPedido,
        searchInput: !!searchInput
    });

    // Functions
    const loadData = async () => {
        try {
            console.log('Loading Pedidos Data...');
            const [pedidosData, proveedoresData, ppData] = await Promise.all([
                api.get('/pedidos'),
                api.get('/proveedores'),
                api.get('/producto-proveedores')
            ]);

            pedidos = pedidosData;
            proveedores = proveedoresData;
            allProductoProveedores = ppData;

            renderTable();
            populateProveedoresSelect();
        } catch (error) {
            console.error('Error loading data:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PEDIDOS.LOAD_ERROR, 'error');
        }
    };

    const populateProveedoresSelect = () => {
        if (!selectProveedor) return;
        selectProveedor.innerHTML = `<option value="">${CONSTANTS.PEDIDOS.SELECT_PROVIDER}</option>`;
        proveedores.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = p.nombre;
            selectProveedor.appendChild(option);
        });
    };

    let gridInstance = null;

    const renderTable = async () => {
        const gridElement = document.getElementById('tablaPedidos');
        if (!gridElement) return;

        // Lazy load Grid.js
        const { Grid, h, html } = await import("/js/vendor/gridjs.production.es.min.js");

        const gridData = pedidos.map(pedido => [
            pedido.id.substring(0, 8) + '...',
            pedido.fecha_entrega ? new Date(pedido.fecha_entrega).toLocaleDateString() : '-',
            pedido.estado || 'pendiente',
            `${pedido.coste_total} €`,
            pedido.id // Hidden ID
        ]);

        if (gridInstance) {
            gridInstance.updateConfig({
                data: gridData
            }).forceRender();
            return;
        }

        // Fix for WAVE "Redundant title text" via MutationObserver
        // This is more robust than events for async rendering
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
                container.setAttribute('aria-label', 'Listado de pedidos');
            }
        });

        observer.observe(gridElement, {
            childList: true,
            subtree: true
        });

        gridInstance = new Grid({
            columns: [
                'ID',
                'Fecha Entrega',
                {
                    name: 'Estado',
                    formatter: (cell) => {
                        let colorClass = 'bg-yellow-100 text-yellow-800'; // Default: pendiente
                        if (cell === 'recibido') {
                            colorClass = 'bg-green-100 text-green-800';
                        } else if (cell === 'incidencia') {
                            colorClass = 'bg-red-100 text-red-800';
                        } else if (cell === 'resuelto') {
                            colorClass = 'bg-blue-100 text-blue-800';
                        }
                        return h('span', { className: `px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClass}` }, cell);
                    }
                },
                'Coste Total',
                {
                    name: 'Acciones',
                    formatter: (cell, row) => {
                        const id = row.cells[row.cells.length - 1].data;
                        return h('div', { className: 'flex justify-end' },
                            h('button', {
                                className: 'text-red-600 hover:text-red-900',
                                'aria-label': 'Eliminar pedido',
                                onClick: () => deletePedido(id)
                            }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                                h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' })
                            ))
                        );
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
                    'placeholder': 'Buscar pedidos...'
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
                thead: 'bg-gray-50 text-gray-900', // Darker text
                th: 'px-6 py-3 text-left text-xs font-medium text-gray-900 uppercase tracking-wider', // Darker text
                td: 'px-6 py-4 whitespace-nowrap text-sm text-gray-900' // Darker text
            }
        });

        gridInstance.render(gridElement);
    };

    const updateProviderProducts = () => {
        const proveedorId = selectProveedor.value;
        if (!listaProductosPedido) return;
        listaProductosPedido.innerHTML = ''; // Clear rows

        if (!proveedorId) {
            if (btnAddProductoRow) btnAddProductoRow.disabled = true;
            currentProviderProducts = [];
            return;
        }

        currentProviderProducts = allProductoProveedores.filter(pp => {
            if (!pp.proveedor || !pp.proveedor.id) return false;
            return pp.proveedor.id == proveedorId;
        });

        if (currentProviderProducts.length === 0) {
            notifications.show(CONSTANTS.NOTIFICATIONS.WARNING, CONSTANTS.PEDIDOS.NO_PROVIDER_PRODUCTS, 'warning');
            if (btnAddProductoRow) btnAddProductoRow.disabled = true;
        } else {
            if (btnAddProductoRow) btnAddProductoRow.disabled = false;
        }

        calculateTotal();
    };

    const addProductRow = () => {
        if (!listaProductosPedido) return;
        const row = document.createElement('div');
        row.className = 'producto-row flex items-center space-x-2 mb-2';
        row.innerHTML = `
            <select class="select-producto flex-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm" required>
                <option value="">Seleccionar Producto</option>
                ${currentProviderProducts.map(pp => `
                    <option value="${pp.id}" data-precio="${pp.precioUnitario || 0}">
                        ${pp.producto.nombre} - ${pp.precioUnitario || 0} €
                    </option>
                `).join('')}
            </select>
            <input type="number" class="input-cantidad w-20 block py-2 px-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm" value="1" min="1" required>
            <span class="subtotal w-24 text-right text-sm text-gray-900">0.00 €</span>
            <button type="button" class="btn-remove-row text-red-600 hover:text-red-900 font-bold p-2">
                &times;
            </button>
        `;

        listaProductosPedido.appendChild(row);

        const select = row.querySelector('.select-producto');
        const input = row.querySelector('.input-cantidad');
        const btnRemove = row.querySelector('.btn-remove-row');

        const updateSubtotal = () => {
            const precio = parseFloat(select.selectedOptions[0]?.dataset.precio || 0);
            const cantidad = parseFloat(input.value || 0);
            const subtotal = precio * cantidad;
            row.querySelector('.subtotal').textContent = subtotal.toFixed(2) + ' €';
            calculateTotal();
        };

        select.addEventListener('change', updateSubtotal);
        input.addEventListener('input', updateSubtotal);
        btnRemove.addEventListener('click', () => {
            row.remove();
            calculateTotal();
        });
    };

    const calculateTotal = () => {
        let total = 0;
        document.querySelectorAll('.producto-row').forEach(row => {
            const subtotalText = row.querySelector('.subtotal').textContent;
            total += parseFloat(subtotalText) || 0;
        });
        if (totalCosteSpan) totalCosteSpan.textContent = total.toFixed(2);
    };

    const openModal = () => {
        if (!modalPedido) return;
        modalPedido.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalPedido);
        
        // Enforce focus on the first element specifically for this modal
        setTimeout(() => {
            if (selectProveedor) selectProveedor.focus();
        }, 100);

        if (formPedido) formPedido.reset();
        if (listaProductosPedido) listaProductosPedido.innerHTML = '';
        if (totalCosteSpan) totalCosteSpan.textContent = '0.00';
        if (btnAddProductoRow) btnAddProductoRow.disabled = true;
    };

    const closeModal = () => {
        if (modalPedido) {
            modalPedido.classList.add('hidden');
        }
    };

    const savePedido = async (e) => {
        e.preventDefault();

        const proveedorId = selectProveedor.value;
        if (!proveedorId) {
            notifications.show(CONSTANTS.NOTIFICATIONS.WARNING, CONSTANTS.PEDIDOS.SELECT_PROVIDER, 'warning');
            return;
        }

        const productos = [];
        document.querySelectorAll('.producto-row').forEach(row => {
            const select = row.querySelector('.select-producto');
            const input = row.querySelector('.input-cantidad');
            const ppId = select.value;

            if (ppId) {
                productos.push({
                    productoProveedorId: ppId,
                    cantidad: parseFloat(input.value),
                    precio_unitario: parseFloat(select.selectedOptions[0].dataset.precio),
                    observaciones: ''
                });
            }
        });

        if (productos.length === 0) {
            notifications.show(CONSTANTS.NOTIFICATIONS.WARNING, CONSTANTS.PEDIDOS.ADD_PRODUCT_WARNING, 'warning');
            return;
        }

        const token = localStorage.getItem('authToken');
        if (!token) {
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.NOTIFICATIONS.AUTH_ERROR, 'error');
            return;
        }

        const payloadToken = JSON.parse(atob(token.split('.')[1]));
        const usuarioId = payloadToken.sub;

        const payload = {
            usuarioId: usuarioId,
            fecha_entrega: fechaEntregaInput && fechaEntregaInput.value ? fechaEntregaInput.value : null,
            coste_total: parseFloat(totalCosteSpan.textContent),
            pedidoProductos: productos
        };

        try {
            await api.post('/pedidos', payload);
            closeModal();
            loadData();
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PEDIDOS.CREATE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error creating order:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PEDIDOS.CREATE_ERROR, 'error');
        }
    };

    const deletePedido = async (id) => {
        const confirmed = await showConfirm(CONSTANTS.PEDIDOS.DELETE_TITLE, CONSTANTS.PEDIDOS.DELETE_CONFIRM);
        if (!confirmed) return;
        try {
            await api.delete(`/pedidos/${id}`);
            loadData();
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PEDIDOS.DELETE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error deleting order:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PEDIDOS.DELETE_ERROR, 'error');
        }
    };

    // Event Listeners
    console.log('Attaching Pedidos event listeners...');

    if (searchInput) {
        // Grid.js handles search internally
    }

    if (btnNuevoPedido) btnNuevoPedido.addEventListener('click', openModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (selectProveedor) selectProveedor.addEventListener('change', updateProviderProducts);
    if (btnAddProductoRow) btnAddProductoRow.addEventListener('click', addProductRow);
    if (formPedido) formPedido.addEventListener('submit', savePedido);

    window.addEventListener('click', (e) => {
        if (modalPedido && e.target === modalPedido) closeModal();
    });

    // Initial Load
    loadData();
}
