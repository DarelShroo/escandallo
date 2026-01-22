import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';
import { showConfirm } from './confirm-modal.js';
import { Grid, h, html } from "/js/vendor/gridjs.production.es.min.js";
import { CONSTANTS } from '../scripts/constants.js';

/**
 * Inicializa el componente de Inventario.
 * Configura la tabla Grid.js y los modales de gestión.
 */
export function init() {
    console.log('Inventario component initialized (Grid.js)');

    // State
    let inventarioItems = [];
    let productoProveedores = [];
    let gridInstance = null;

    // DOM Elements
    const btnNuevoItem = document.getElementById('btnNuevoItem');
    const btnModoRapido = document.getElementById('btnModoRapido');
    const modalInventario = document.getElementById('modalInventario');
    const formInventario = document.getElementById('formInventario');
    const modalTitle = document.getElementById('modalTitleInventario');
    const closeModalBtn = document.querySelector('.close-modal-inventario');

    // Quick Mode Elements
    const modalModoRapido = document.getElementById('modalModoRapido');
    const closeModalRapidoBtn = document.querySelector('.close-modal-rapido');
    const tbodyModoRapido = document.getElementById('tbodyModoRapido');
    const btnGuardarRapido = document.getElementById('btnGuardarRapido');

    // Inputs
    const inventarioIdInput = document.getElementById('inventarioId');
    const productoProveedorSelect = document.getElementById('productoProveedorId');
    const cantidadActualInput = document.getElementById('cantidadActual');
    const cantidadMinimaInput = document.getElementById('cantidadMinima');
    const cantidadMaximaInput = document.getElementById('cantidadMaxima');
    const ubicacionSelect = document.getElementById('ubicacionAlmacen');
    const fechaCaducidadInput = document.getElementById('fechaCaducidad');

    // Functions
    const loadData = async () => {
        try {
            const [invData, ppData] = await Promise.all([
                api.get('/inventario'),
                api.get('/producto-proveedores')
            ]);
            console.log('Inventory Data:', invData);
            console.log('Provider Data:', ppData);

            inventarioItems = Array.isArray(invData) ? invData : [];
            productoProveedores = Array.isArray(ppData) ? ppData : [];

            renderGrid();
            populateProductoProveedorSelect();
        } catch (error) {
            console.error('Error loading inventory data:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.INVENTARIO.LOAD_ERROR, 'error');
        }
    };

    const populateProductoProveedorSelect = () => {
        if (!productoProveedorSelect) return;
        productoProveedorSelect.innerHTML = '<option value="">Seleccionar...</option>';
        productoProveedores.forEach(pp => {
            const option = document.createElement('option');
            option.value = pp.id;
            option.textContent = `${pp.producto.nombre} (${pp.proveedor.nombre})`;
            productoProveedorSelect.appendChild(option);
        });
    };

    const renderGrid = () => {
        const gridElement = document.getElementById('gridInventario');
        if (!gridElement) return;

        // Transform data for Grid.js
        const data = inventarioItems.map(item => {
            const pp = item.productoProveedor || {};
            const producto = pp.producto || { nombre: 'Desconocido', unidad: '' };
            const proveedor = pp.proveedor || { nombre: 'Desconocido' };

            return [
                { name: producto.nombre, image: producto.pathImg },
                proveedor.nombre,
                { current: item.cantidad_actual, min: item.cantidad_minima, unit: producto.unidad || '' },
                item.cantidad_minima,
                item.cantidad_maxima || '-',
                item.ubicacion_almacen,
                item.fecha_caducidad ? new Date(item.fecha_caducidad).toLocaleDateString() : '-',
                item.id // Hidden ID for actions
            ];
        });

        console.log('Grid Data:', data);

        if (gridInstance) {
            gridInstance.updateConfig({
                data: data
            }).forceRender();
        } else {
            gridInstance = new Grid({
                columns: [
                    {
                        name: 'Producto',
                        formatter: (cell, row) => {
                            // The cell value is the product name.
                            // We need the image URL.
                            // Grid.js data mapping is tricky if we want to access other data.
                            // We can pass an object { name, image } as the cell data.
                            return h('div', { className: 'flex items-center' },
                                h('div', { className: 'h-10 w-10 flex-shrink-0 mr-4' },
                                    cell.image
                                        ? h('img', {
                                            className: 'h-10 w-10 rounded-md object-cover',
                                            src: `${api.baseUrl}/${cell.image}`,
                                            alt: `Imagen del producto: ${cell.name}`,
                                            onError: (e) => {
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = '<svg class="h-10 w-10 text-gray-300" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" /></svg>';
                                            }
                                        })
                                        : h('svg', { className: 'h-10 w-10 text-gray-300', fill: 'currentColor', viewBox: '0 0 24 24' },
                                            h('path', { 'fill-rule': 'evenodd', d: 'M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z', 'clip-rule': 'evenodd' })
                                        )
                                ),
                                h('div', { className: 'text-sm font-medium text-gray-900' }, cell.name)
                            );
                        }
                    },
                    'Proveedor',
                    {
                        name: 'Stock Actual',
                        formatter: (cell) => {
                            if (typeof cell === 'object' && cell !== null) {
                                return `${cell.current} ${cell.unit}`;
                            }
                            return cell;
                        }
                    },
                    'Mínimo',
                    'Máximo',
                    'Ubicación',
                    'Caducidad',
                    {
                        name: 'Acciones',
                        formatter: (cell, row) => {
                            // row.cells contains all cells including hidden ones.
                            // ID is at index 7 (0-based) in the data array passed above?
                            // No, data array has 8 elements: 0..7.
                            // 0: Producto, 1: Proveedor, 2: Stock, 3: Min, 4: Max, 5: Ubicacion, 6: Caducidad, 7: ID.
                            // Columns definition:
                            // 0: Producto, 1: Proveedor, 2: Stock, 3: Min, 4: Max, 5: Ubicacion, 6: Caducidad, 7: Acciones, 8: ID.
                            // Grid.js maps data to columns.
                            // If we have 8 data items and 9 columns (one computed 'Acciones'), we need to be careful.
                            // Actually, Grid.js matches data to columns by index if not specified?
                            // Or we can use `data` function in column def.
                            // Let's rely on the hidden ID column being the last one in `row.cells`.

                            // Find the cell corresponding to the hidden ID column.
                            // It should be the last cell in row.cells.
                            const idCell = row.cells[row.cells.length - 1];
                            const id = idCell ? idCell.data : null;

                            return h('div', { className: 'flex space-x-2' },
                                h('button', {
                                    className: 'text-brand-red hover:text-brand-dark',
                                    'aria-label': 'Editar item de inventario',
                                    onClick: () => openModal(id)
                                }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                                    h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z' })
                                )),
                                h('button', {
                                    className: 'text-red-600 hover:text-red-900',
                                    'aria-label': 'Eliminar item de inventario',
                                    onClick: () => deleteItem(id)
                                }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                                    h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' })
                                ))
                            );
                        }
                    },
                    { name: 'ID', hidden: true }
                ],
                data: data,
                search: true,
                sort: true,
                resizable: true,
                autoWidth: false, /* Igual que en Productos */
                pagination: {
                    limit: 10
                },
                language: {
                    'search': {
                        'placeholder': 'Buscar en inventario...'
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

            // Fix for WAVE "Redundant title text" via MutationObserver
            const observer = new MutationObserver((mutations) => {
                const buttons = gridElement.querySelectorAll('.gridjs-pages button');
                buttons.forEach(btn => {
                    if (btn.getAttribute('title')) {
                        btn.removeAttribute('title');
                    }
                });
            });

            observer.observe(gridElement, {
                childList: true,
                subtree: true
            });
        }
    };

    const openModal = (id = null) => {
        if (!modalInventario) return;

        if (id) {
            // Edit
            const item = inventarioItems.find(i => i.id === id);
            if (!item) return;

            if (modalTitle) modalTitle.textContent = CONSTANTS.INVENTARIO.EDIT_TITLE;
            if (inventarioIdInput) inventarioIdInput.value = item.id;
            if (productoProveedorSelect) productoProveedorSelect.value = item.productoProveedor.id;
            if (cantidadActualInput) cantidadActualInput.value = item.cantidad_actual;
            if (cantidadMinimaInput) cantidadMinimaInput.value = item.cantidad_minima;
            if (cantidadMaximaInput) cantidadMaximaInput.value = item.cantidad_maxima || '';
            if (ubicacionSelect) ubicacionSelect.value = item.ubicacion_almacen;
            if (fechaCaducidadInput) fechaCaducidadInput.value = item.fecha_caducidad.split('T')[0];
        } else {
            // Create
            if (modalTitle) modalTitle.textContent = CONSTANTS.INVENTARIO.NEW_TITLE;
            if (formInventario) formInventario.reset();
            if (inventarioIdInput) inventarioIdInput.value = '';
        }
        modalInventario.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalInventario);
    };

    const closeModal = () => {
        if (modalInventario) {
            modalInventario.classList.add('hidden');
        }
    };

    const saveItem = async (e) => {
        e.preventDefault();

        const data = {
            productoProveedorId: productoProveedorSelect.value,
            cantidad_actual: parseInt(cantidadActualInput.value),
            cantidad_minima: parseInt(cantidadMinimaInput.value),
            cantidad_maxima: cantidadMaximaInput.value ? parseInt(cantidadMaximaInput.value) : null,
            ubicacion_almacen: ubicacionSelect.value,
            fecha_caducidad: fechaCaducidadInput.value
        };

        const id = inventarioIdInput.value;

        try {
            if (id) {
                await api.request(`/inventario/${id}`, 'PATCH', data);
            } else {
                await api.post('/inventario', data);
            }
            closeModal();
            loadData();
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.INVENTARIO.SAVE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error saving inventory item:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.INVENTARIO.SAVE_ERROR + ': ' + error.message, 'error');
        }
    };

    const deleteItem = async (id) => {
        const confirmed = await showConfirm(CONSTANTS.INVENTARIO.DELETE_TITLE, CONSTANTS.INVENTARIO.DELETE_CONFIRM);
        if (!confirmed) return;

        try {
            await api.delete(`/inventario/${id}`);
            loadData();
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.INVENTARIO.DELETE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error deleting item:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.INVENTARIO.DELETE_ERROR, 'error');
        }
    };

    // --- Quick Mode Logic ---

    const openQuickMode = () => {
        if (!modalModoRapido || !tbodyModoRapido) return;

        tbodyModoRapido.innerHTML = '';
        inventarioItems.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${item.productoProveedor.producto.nombre}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${item.cantidad_actual}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    <input type="number" class="input-quick-add focus:ring-brand-red focus:border-brand-red block w-24 sm:text-sm border-gray-300 rounded-md text-gray-900" data-id="${item.id}" placeholder="0" min="0">
                </td>
            `;
            tbodyModoRapido.appendChild(tr);
        });

        modalModoRapido.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalModoRapido);
    };

    const closeQuickMode = () => {
        if (modalModoRapido) {
            modalModoRapido.classList.add('hidden');
        }
    };

    const saveQuickMode = async () => {
        const inputs = document.querySelectorAll('.input-quick-add');
        const updates = [];

        inputs.forEach(input => {
            const val = parseInt(input.value);
            if (val > 0) {
                updates.push({
                    id: input.dataset.id,
                    amount: val
                });
            }
        });

        if (updates.length === 0) {
            notifications.show(CONSTANTS.NOTIFICATIONS.INFO, CONSTANTS.INVENTARIO.NO_CHANGES, 'info');
            return;
        }

        try {
            const promises = updates.map(update => {
                const item = inventarioItems.find(i => i.id === update.id);
                if (!item) return Promise.resolve();

                const newQuantity = item.cantidad_actual + update.amount;
                return api.request(`/inventario/${item.id}`, 'PATCH', {
                    cantidad_actual: newQuantity
                });
            });

            await Promise.all(promises);

            closeQuickMode();
            loadData();
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.INVENTARIO.STOCK_UPDATE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error updating stock:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.INVENTARIO.STOCK_UPDATE_ERROR, 'error');
        }
    };

    // Listeners
    console.log('Attaching Inventario event listeners...');

    if (btnNuevoItem) btnNuevoItem.addEventListener('click', () => openModal());
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (formInventario) formInventario.addEventListener('submit', saveItem);

    if (btnModoRapido) btnModoRapido.addEventListener('click', openQuickMode);
    if (closeModalRapidoBtn) closeModalRapidoBtn.addEventListener('click', closeQuickMode);
    if (btnGuardarRapido) btnGuardarRapido.addEventListener('click', saveQuickMode);

    window.addEventListener('click', (e) => {
        if (modalInventario && e.target === modalInventario) closeModal();
        if (modalModoRapido && e.target === modalModoRapido) closeQuickMode();
    });

    // Init
    loadData();
}
