import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';
import { showConfirm } from './confirm-modal.js';
import { Grid, h, html } from "/js/vendor/gridjs.production.es.min.js";

/**
 * Inicializa el componente de Proveedores.
 * Gestiona el listado y CRUD de proveedores.
 */
export function init() {
    console.log('Proveedores component initialized');

    // State
    let proveedores = [];

    // DOM Elements
    const tablaProveedores = document.getElementById('tablaProveedores');
    const btnNuevoProveedor = document.getElementById('btnNuevoProveedor');
    const modalProveedor = document.getElementById('modalProveedor');
    const formProveedor = document.getElementById('formProveedor');
    const modalTitle = document.getElementById('modalTitleProveedor');
    const closeModalBtn = document.querySelector('.close-modal');
    const buscarProveedorInput = document.getElementById('buscarProveedor');

    console.log('Proveedores Elements found:', {
        tablaProveedores: !!tablaProveedores,
        btnNuevoProveedor: !!btnNuevoProveedor,
        modalProveedor: !!modalProveedor,
        buscarProveedorInput: !!buscarProveedorInput
    });

    // Inputs
    const proveedorIdInput = document.getElementById('proveedorId');
    const nombreInput = document.getElementById('nombre');
    const contactoInput = document.getElementById('contacto');
    const telefonoInput = document.getElementById('telefono');

    // Functions
    const loadProveedores = async () => {
        try {
            console.log('Calling Backend: GET /proveedores');
            proveedores = await api.get('/proveedores');
            renderTable();
        } catch (error) {
            console.error('Error loading proveedores:', error);
            notifications.show('Error', 'Error al cargar proveedores', 'error');
        }
    };

    const filterProveedores = () => {
        // Grid.js handles search
    };

    const renderTable = (data = proveedores) => {
        const gridElement = document.getElementById('tablaProveedores');
        if (!gridElement) return;

        gridElement.innerHTML = '';

        const gridData = data.map(proveedor => [
            proveedor.nombre,
            proveedor.contacto || '-',
            proveedor.telefono || '-',
            proveedor.id // Hidden ID
        ]);

        new Grid({
            columns: [
                'Nombre',
                'Contacto',
                'Teléfono',
                {
                    name: 'Acciones',
                    formatter: (cell, row) => {
                        const id = row.cells[row.cells.length - 1].data;
                        return h('div', { className: 'flex justify-end space-x-2' },
                            h('button', {
                                className: 'text-brand-red hover:text-brand-dark mr-2',
                                'aria-label': 'Editar proveedor',
                                onClick: () => openModal(id)
                            }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                                h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z' })
                            )),
                            h('button', {
                                className: 'text-red-600 hover:text-red-900',
                                'aria-label': 'Eliminar proveedor',
                                onClick: () => deleteProveedor(id)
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
            sort: true,
            resizable: true,
            autoWidth: false, /* Igual que en Productos */
            pagination: {
                limit: 10
            },
            language: {
                'search': {
                    'placeholder': 'Buscar proveedores...'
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
    };

    const openModal = (id = null) => {
        if (!modalProveedor) return;

        if (id) {
            // Edit Mode
            const proveedor = proveedores.find(p => p.id == id);
            if (!proveedor) return;

            if (modalTitle) modalTitle.textContent = 'Editar Proveedor';
            if (proveedorIdInput) proveedorIdInput.value = proveedor.id;
            if (nombreInput) nombreInput.value = proveedor.nombre;
            if (contactoInput) contactoInput.value = proveedor.contacto || '';
            if (telefonoInput) telefonoInput.value = proveedor.telefono || '';
        } else {
            // Create Mode
            if (modalTitle) modalTitle.textContent = 'Nuevo Proveedor';
            if (formProveedor) formProveedor.reset();
            if (proveedorIdInput) proveedorIdInput.value = '';
        }
        modalProveedor.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalProveedor);
    };

    const closeModal = () => {
        if (modalProveedor) {
            modalProveedor.classList.add('hidden');
        }
    };

    const saveProveedor = async (e) => {
        e.preventDefault();

        const data = {
            nombre: nombreInput.value.trim(),
            contacto: contactoInput.value.trim(),
            telefono: telefonoInput.value.trim()
        };

        const id = proveedorIdInput.value;

        try {
            if (id) {
                // Update
                console.log(`Calling Backend: PATCH /proveedores/${id}`, data);
                await api.request(`/proveedores/${id}`, 'PATCH', data);
            } else {
                // Create
                console.log('Calling Backend: POST /proveedores', data);
                await api.post('/proveedores', data);
            }
            closeModal();
            loadProveedores();
            notifications.show('Éxito', 'Proveedor guardado correctamente', 'success');
        } catch (error) {
            console.error('Error saving proveedor:', error);
            notifications.show('Error', 'Error al guardar el proveedor', 'error');
        }
    };

    const deleteProveedor = async (id) => {
        const confirmed = await showConfirm('Eliminar Proveedor', '¿Estás seguro de eliminar este proveedor?');
        if (!confirmed) return;

        try {
            console.log(`Calling Backend: DELETE /proveedores/${id}`);
            await api.delete(`/proveedores/${id}`);
            loadProveedores();
            notifications.show('Éxito', 'Proveedor eliminado correctamente', 'success');
        } catch (error) {
            console.error('Error deleting proveedor:', error);
            notifications.show('Error', 'Error al eliminar el proveedor', 'error');
        }
    };

    // Event Listeners
    console.log('Attaching Proveedores event listeners...');

    if (buscarProveedorInput) {
        // Grid.js handles search
    }

    if (btnNuevoProveedor) {
        btnNuevoProveedor.addEventListener('click', () => openModal());
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (formProveedor) {
        formProveedor.addEventListener('submit', saveProveedor);
    }

    window.addEventListener('click', (e) => {
        if (modalProveedor && e.target === modalProveedor) {
            closeModal();
        }
    });

    // Initial Load
    loadProveedores();
}
