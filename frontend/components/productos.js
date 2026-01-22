import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';
import { showConfirm } from './confirm-modal.js';
import { Grid, h, html } from "/js/vendor/gridjs.production.es.min.js";
import { CONSTANTS } from '../scripts/constants.js';

/**
 * Inicializa el componente de Productos.
 * Gestiona el listado, creación, edición y eliminación de productos,
 * así como la vinculación con proveedores y búsqueda OpenFoodFacts.
 */
export function init() {
    console.log('Productos component initialized');

    // State
    let productos = [];
    let gridInstance = null;

    // DOM Elements
    const tablaProductos = document.getElementById('tablaProductos');
    const btnNuevoProducto = document.getElementById('btnNuevoProducto');
    const modalProducto = document.getElementById('modalProducto');
    const formProducto = document.getElementById('formProducto');
    const modalTitle = document.getElementById('modalTitle');
    const closeModalBtn = document.querySelector('.close-modal');
    const buscarProductoInput = document.getElementById('buscarProducto');
    // Proveedores Logic Elements
    const sectionProveedores = document.getElementById('sectionProveedores');
    const selectNewProveedor = document.getElementById('selectNewProveedor');
    const newPrecioInput = document.getElementById('newPrecio');
    const newCodigoBarrasInput = document.getElementById('newCodigoBarras');
    const btnAddProveedor = document.getElementById('btnAddProveedor');
    const listaProveedoresProducto = document.getElementById('listaProveedoresProducto');
    const btnSearchOFF = document.getElementById('btnSearchOFF');
    const searchBarcodeInput = document.getElementById('searchBarcode');
    const btnScanBarcode = document.getElementById('btnScanBarcode');
    const scannerContainer = document.getElementById('scanner-container');
    const stopScanBtn = document.getElementById('stopScan');
    let html5QrcodeScanner = null;

    console.log('Elements found:', {
        tablaProductos: !!tablaProductos,
        btnNuevoProducto: !!btnNuevoProducto,
        modalProducto: !!modalProducto,
        buscarProductoInput: !!buscarProductoInput,
        sectionProveedores: !!sectionProveedores,
        btnAddProveedor: !!btnAddProveedor
    });

    // Inputs
    const productoIdInput = document.getElementById('productoId');
    const nombreInput = document.getElementById('nombre');
    const marcaInput = document.getElementById('marca');
    const tipoInput = document.getElementById('tipo');
    const cantidadInput = document.getElementById('cantidad');
    const unidadInput = document.getElementById('unidad');
    const descripcionInput = document.getElementById('descripcion');
    const imagenInput = document.getElementById('imagenProducto');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreview = document.getElementById('imagePreview');

    // Functions
    const loadProductos = async () => {
        try {
            console.log('Calling Backend: GET /productos');
            // Add timestamp to prevent caching
            productos = await api.get(`/productos?t=${Date.now()}`);
            renderTable();
        } catch (error) {
            console.error('Error loading products:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PRODUCTOS.LOAD_ERROR, 'error');
        }
    };

    const filterProductos = () => {
        // Grid.js handles search internally via the 'search: true' config.
        // If we want external search input to control Grid.js, we need to use the Grid.js API.
        // For now, we rely on the Grid.js built-in search bar or we can update this later.
        console.log('Filtering handled by Grid.js');
    };

    const renderTable = (data = productos) => {
        console.log('[RENDER] renderTable called with', data.length, 'productos');
        const gridElement = document.getElementById('tablaProductos');
        if (!gridElement) {
            console.error('[RENDER] gridElement not found!');
            return;
        }

        const gridData = data.map(producto => [
            {
                name: producto.nombre,
                image: producto.pathImg,
                id: producto.id
            },
            producto.marca || '-',
            producto.tipo || '-',
            producto.unidad || '-',
            producto.cantidad || '-',
            null,
            producto.id // Hidden ID for actions
        ]);

        if (gridInstance) {
            console.log('[RENDER] Updating existing GridJS instance');
            gridInstance.updateConfig({
                data: gridData
            }).forceRender();
            return;
        }

        // Clear skeleton loader just before rendering
        gridElement.innerHTML = '';

        console.log('[RENDER] Creating new GridJS instance');

        const fixPaginationTitles = () => {
            const buttons = gridElement.querySelectorAll('.gridjs-pages button');
            buttons.forEach(btn => {
                // Remove title if it duplicates aria-label or text content
                if (btn.getAttribute('title')) {
                    btn.removeAttribute('title');
                }
            });

            // Fix container role label
            const container = gridElement.querySelector('.gridjs-container');
            if (container && !container.getAttribute('aria-label')) {
                container.setAttribute('aria-label', 'Listado de productos');
            }
        };

        gridInstance = new Grid({
            columns: [
                {
                    name: 'Producto',
                    resizable: true,
                    formatter: (cell, row) => {
                        return h('div', { className: 'flex items-center' },
                            h('div', { className: 'h-10 w-10 flex-shrink-0 mr-4' },
                                cell.image
                                    ? h('img', {
                                        className: 'h-10 w-10 rounded-md object-cover',
                                        src: `${api.baseUrl}/${cell.image.replace(/\.(jpg|jpeg|png)$/i, '.webp')}`,
                                        alt: `Imagen del producto: ${cell.name}`,
                                        width: "40",
                                        height: "40",
                                        loading: "lazy",
                                        onError: (e) => {
                                            // Fallback to original if WebP fails
                                            const originalSrc = `${api.baseUrl}/${cell.image}`;
                                            if (e.target.src !== originalSrc) {
                                                e.target.src = originalSrc;
                                            } else {
                                                e.target.style.display = 'none';
                                                e.target.parentElement.innerHTML = '<svg class="h-10 w-10 text-gray-300" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" /></svg>';
                                            }
                                        }
                                    })
                                    : h('svg', { className: 'h-10 w-10 text-gray-300', fill: 'currentColor', viewBox: '0 0 24 24' },
                                        h('path', { 'fill-rule': 'evenodd', d: 'M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z', 'clip-rule': 'evenodd' })
                                    )
                            ),
                            h('div', {
                                className: 'text-sm font-medium text-gray-900 min-w-0 break-words whitespace-normal cursor-help',
                                title: `Nombre: ${cell.name}\nMarca: ${row.cells[1].data || '-'}\nTipo: ${row.cells[2].data || '-'}\nUnidad: ${row.cells[3].data || '-'}\nDescripción: ${row.cells[5].data || 'Sin descripción'}`
                            }, cell.name)
                        );
                    }
                },
                'Marca',
                'Tipo',
                'Unidad',
                'Cantidad',
                {
                    name: 'Acciones',
                    formatter: (cell, row) => {
                        const id = row.cells[row.cells.length - 1].data;
                        return h('div', { className: 'flex justify-end space-x-2 actions-group' },
                            h('button', {
                                className: 'text-brand-red hover:text-brand-dark mr-2',
                                'aria-label': 'Editar producto',
                                onClick: () => openModal(id)
                            }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                                h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z' })
                            )),
                            h('button', {
                                className: 'text-red-600 hover:text-red-900',
                                'aria-label': 'Eliminar producto',
                                onClick: () => deleteProducto(id)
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
            autoWidth: false, /* Prevent Grid.js from adding fixed widths to cells */
            pagination: {
                limit: 10
            },
            language: {
                'search': {
                    'placeholder': 'Buscar productos...'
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

        gridInstance.on('ready', () => {
            fixPaginationTitles();
            // Enable horizontal navigation for all action groups
            setTimeout(() => {
                document.querySelectorAll('.actions-group').forEach(group => {
                     accessibilityManager.enableHorizontalKeyNavigation(group);
                });
            }, 100);
        });
        gridInstance.on('component:updated', () => {
            setTimeout(() => {
                fixPaginationTitles();
                document.querySelectorAll('.actions-group').forEach(group => {
                     accessibilityManager.enableHorizontalKeyNavigation(group);
                });
            }, 50);
        });
    };


    const openModal = (id = null) => {
        console.log('Opening modal', id ? 'Edit' : 'New');
        if (!modalProducto) {
            console.error('Modal element not found!');
            return;
        }

        if (id) {
            // Edit Mode
            const producto = productos.find(p => p.id === id);
            if (!producto) return;

            modalTitle.textContent = CONSTANTS.PRODUCTOS.EDIT_TITLE;
            productoIdInput.value = producto.id;
            nombreInput.value = producto.nombre;
            marcaInput.value = producto.marca || '';
            tipoInput.value = producto.tipo || 'otro';
            cantidadInput.value = producto.cantidad || '';
            unidadInput.value = producto.unidad || 'unidad';

            descripcionInput.value = producto.descripcion || '';

            // Show Provider Section
            if (sectionProveedores) {
                sectionProveedores.classList.remove('hidden');
                loadProductoProveedores(id);
            }
            if (document.getElementById('helpProveedores')) {
                document.getElementById('helpProveedores').style.display = 'none';
            }

            // Show existing image
            if (producto.pathImg && imagePreview && imagePreviewContainer) {
                imagePreview.src = `${api.baseUrl}/${producto.pathImg}`;
                imagePreviewContainer.classList.remove('hidden');
            } else {
                if (imagePreviewContainer) imagePreviewContainer.classList.add('hidden');
            }
        } else {
            // Create Mode
            modalTitle.textContent = CONSTANTS.PRODUCTOS.NEW_TITLE;
            formProducto.reset();
            productoIdInput.value = '';

            // Hide Provider Section (must save product first)
            if (sectionProveedores) {
                sectionProveedores.classList.add('hidden');
            }
            if (document.getElementById('helpProveedores')) {
                document.getElementById('helpProveedores').style.display = 'block';
            }
        }

        // Reset Image Preview
        currentOffImageUrl = null;

        if (imagenInput) imagenInput.value = '';
        if (imagePreviewContainer) imagePreviewContainer.classList.add('hidden');
        if (imagePreview) imagePreview.src = '';

        // ENSURE MODAL IS VISIBLE - both class and display style
        modalProducto.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalProducto);
        modalProducto.style.display = 'grid';
        modalProducto.style.placeItems = 'center';

        // Auto-focus barcode search for scanner
        if (!id && searchBarcodeInput) {
            setTimeout(() => {
                searchBarcodeInput.focus();
                searchBarcodeInput.select();
            }, 150);
        }
    };

    const closeModal = () => {
        if (modalProducto) {
            modalProducto.classList.add('hidden');
            modalProducto.style.display = 'none';
            stopScanning(); // Ensure scanner stops when modal closes
        }
    };

    const saveProducto = async (e) => {
        e.preventDefault();

        // ... (data preparation omitted)
        const id = productoIdInput.value;
        const formData = new FormData();
        // ... (formData population omitted)
        formData.append('nombre', nombreInput.value.trim());
        formData.append('marca', marcaInput.value.trim());
        formData.append('tipo', tipoInput.value);
        if (cantidadInput.value) {
            formData.append('cantidad', parseFloat(cantidadInput.value));
        }
        formData.append('unidad', unidadInput.value);
        formData.append('descripcion', descripcionInput.value.trim());
        if (currentOffImageUrl) {
            formData.append('imageUrl', currentOffImageUrl);
        }

        if (imagenInput && imagenInput.files.length > 0) {
            formData.append('image', imagenInput.files[0]);
        }

        try {
            if (id) {
                // Update
                console.log(`Calling Backend: PATCH /productos/${id}`);
                await api.request(`/productos/${id}`, 'PATCH', formData);
            } else {
                // Create
                console.log('Calling Backend: POST /productos');
                await api.post('/productos', formData);
            }
            closeModal();
            await loadProductos(); // Await reload
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PRODUCTOS.SAVE_SUCCESS, 'success');
        } catch (error) {
            console.error('Error saving product:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PRODUCTOS.SAVE_ERROR, 'error');
        }
    };

    const deleteProducto = async (id) => {
        console.log('[DELETE] Starting deleteProducto for id:', id);
        const confirmed = await showConfirm(CONSTANTS.PRODUCTOS.DELETE_TITLE, CONSTANTS.PRODUCTOS.DELETE_CONFIRM);
        console.log('[DELETE] Confirmation result:', confirmed);
        if (!confirmed) {
            console.log('[DELETE] User cancelled deletion');
            return;
        }

        try {
            console.log(`[DELETE] Calling Backend: DELETE /productos/${id}`);
            console.log('[DELETE] Before api.delete');
            const deleteResult = await api.delete(`/productos/${id}`);
            console.log('[DELETE] After api.delete, result:', deleteResult);

            console.log('[DELETE] About to call loadProductos');
            await loadProductos(); // Await reload
            console.log('[DELETE] After loadProductos');

            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PRODUCTOS.DELETE_SUCCESS, 'success');
            console.log('[DELETE] Success notification shown');
        } catch (error) {
            console.error('[DELETE] Error in deleteProducto catch:', error);
            console.error('[DELETE] Error stack:', error.stack);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, error.message || CONSTANTS.PRODUCTOS.DELETE_ERROR, 'error');
        }
    };

    // Proveedores Logic Variables
    let allProveedores = [];
    let currentProductoProveedores = [];

    const loadProveedores = async () => {
        try {
            allProveedores = await api.get('/proveedores');
            populateProveedoresSelect();
        } catch (error) {
            console.error('Error loading proveedores:', error);
        }
    };

    const populateProveedoresSelect = () => {
        if (!selectNewProveedor) return;
        selectNewProveedor.innerHTML = '<option value="">Seleccionar...</option>';
        allProveedores.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = p.nombre;
            selectNewProveedor.appendChild(option);
        });
    };

    const loadProductoProveedores = async (productoId) => {
        try {
            const allPP = await api.get('/producto-proveedores');
            currentProductoProveedores = allPP.filter(pp => pp.producto.id === productoId);
            renderProductoProveedores();
        } catch (error) {
            console.error('Error loading producto-proveedores:', error);
        }
    };

    const renderProductoProveedores = () => {
        if (!listaProveedoresProducto) return;
        listaProveedoresProducto.innerHTML = '';
        currentProductoProveedores.forEach(pp => {
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-2 border-b border-gray-100 last:border-0';

            div.innerHTML = `
                <span class="text-sm text-gray-900">${pp.proveedor.nombre} - ${pp.precioUnitario || '-'} € (${pp.codigoBarras || 'Sin código'})</span>
                <button type="button" aria-label="Desvincular proveedor" class="accion eliminar text-red-600 hover:text-red-900" onclick="this.dispatchEvent(new CustomEvent('delete-pp', { bubbles: true, detail: '${pp.id}' }))">
                    <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            `;

            div.querySelector('button').addEventListener('delete-pp', (e) => deleteProductoProveedor(e.detail));
            listaProveedoresProducto.appendChild(div);
        });
    };

    const addProductoProveedor = async () => {
        console.log('Attempting to add provider link...');
        const proveedorId = selectNewProveedor.value;
        const precio = parseFloat(newPrecioInput.value);
        const codigo = newCodigoBarrasInput.value.trim();
        const productoId = productoIdInput.value;

        if (!proveedorId || !productoId) {
            console.warn('Missing proveedorId or productoId');
            return;
        }

        const payload = {
            productoId: productoId,
            proveedorId: parseInt(proveedorId),
            precioUnitario: precio || 0,
            codigoBarras: codigo
        };

        try {
            await api.post('/producto-proveedores', payload);
            selectNewProveedor.value = '';
            newPrecioInput.value = '';
            newCodigoBarrasInput.value = '';
            loadProductoProveedores(productoId);
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PRODUCTOS.PROVIDER_LINK_SUCCESS, 'success');
        } catch (error) {
            console.error('Error adding provider link:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PRODUCTOS.PROVIDER_LINK_ERROR, 'error');
        }
    };

    const deleteProductoProveedor = async (id) => {
        const confirmed = await showConfirm(CONSTANTS.PRODUCTOS.PROVIDER_UNLINK_TITLE, CONSTANTS.PRODUCTOS.PROVIDER_UNLINK_CONFIRM);
        if (!confirmed) return;
        try {
            await api.delete(`/producto-proveedores/${id}`);
            loadProductoProveedores(productoIdInput.value);
            notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, 'Proveedor desvinculado correctamente', 'success');
        } catch (error) {
            console.error('Error removing provider link:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, error.message || CONSTANTS.PRODUCTOS.PROVIDER_UNLINK_ERROR, 'error');
        }
    };

    const mapCategory = (categories) => {
        if (!categories) return 'otro';
        const cats = categories.toLowerCase();

        if (cats.includes('beverage') || cats.includes('drink') || cats.includes('bebida')) return 'bebida';
        if (cats.includes('vegetable') || cats.includes('plant-based foods') || cats.includes('verdura')) return 'verdura';
        if (cats.includes('fruit') || cats.includes('fruta')) return 'fruta';
        if (cats.includes('meat') || cats.includes('carne')) return 'carne';
        if (cats.includes('seafood') || cats.includes('fish') || cats.includes('pescado')) return 'pescado';
        if (cats.includes('dairy') || cats.includes('milk') || cats.includes('cheese') || cats.includes('yogurt') || cats.includes('lacteo')) return 'lacteo';
        if (cats.includes('egg') || cats.includes('huevo')) return 'huevo';
        if (cats.includes('cereal') || cats.includes('breakfast') || cats.includes('bread')) return 'cereal';
        if (cats.includes('legume') || cats.includes('pulse') || cats.includes('legumbre')) return 'legumbre';
        if (cats.includes('nut') || cats.includes('fruto seco')) return 'fruto_seco';
        if (cats.includes('oil') || cats.includes('fat') || cats.includes('aceite')) return 'aceite';
        if (cats.includes('sugar') || cats.includes('sweet') || cats.includes('azucar')) return 'azucar';
        if (cats.includes('condiment') || cats.includes('sauce') || cats.includes('spice')) return 'condimento';

        return 'otro';
    };

    let currentOffImageUrl = null;

    const searchOFF = async () => {
        const barcode = searchBarcodeInput.value.trim();
        if (!barcode) {
            notifications.show(CONSTANTS.NOTIFICATIONS.WARNING, CONSTANTS.PRODUCTOS.OFF_NO_BARCODE, 'warning');
            return;
        }

        try {
            const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
            const data = await response.json();

            if (data.status === 1) {
                const product = data.product;
                nombreInput.value = product.product_name || '';
                marcaInput.value = product.brands || '';

                // Map category
                const category = mapCategory(product.categories);
                tipoInput.value = category;

                // Try to parse quantity from product_quantity (e.g. "500")
                if (product.product_quantity) {
                    cantidadInput.value = product.product_quantity;
                } else if (product.quantity) {
                    // Sometimes quantity is string like "500 g"
                    const match = product.quantity.match(/(\d+(\.\d+)?)/);
                    if (match) {
                        cantidadInput.value = match[0];
                    }
                }

                // Handle Image
                if (product.image_url) {
                    currentOffImageUrl = product.image_url;
                    // Show preview using the main preview element
                    if (imagePreview && imagePreviewContainer) {
                        imagePreview.src = currentOffImageUrl;
                        imagePreviewContainer.classList.remove('hidden');
                    }
                } else {
                    currentOffImageUrl = null;
                    // Do not hide if user has uploaded an image manually? 
                    // For now, let's assume OFF search overrides manual upload preview if found, or clears it if not found but intended to search.
                    // But maybe better to only clear if we are searching.
                    if (imagePreviewContainer && !imagenInput.value) {
                        imagePreviewContainer.classList.add('hidden');
                    }
                }

                notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, CONSTANTS.PRODUCTOS.OFF_FOUND, 'success');
            } else {
                notifications.show(CONSTANTS.NOTIFICATIONS.WARNING, CONSTANTS.PRODUCTOS.OFF_NOT_FOUND, 'warning');
            }
        } catch (error) {
            console.error('Error searching OFF:', error);
            notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, CONSTANTS.PRODUCTOS.OFF_ERROR, 'error');
        }
    };

    // Scanner Logic
    const loadScript = (src) => {
        return new Promise((resolve, reject) => {
            if (document.querySelector(`script[src="${src}"]`)) {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = src;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    };

    const startScanning = async () => {
        scannerContainer.classList.remove('hidden');

        if (!html5QrcodeScanner) {
            // Lazy load library
            if (typeof Html5Qrcode === 'undefined') {
                try {
                    await loadScript('/scripts/html5-qrcode.min.js');
                } catch (err) {
                    console.error('Error loading Html5Qrcode library', err);
                    notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, 'Error cargando librería de escáner', 'error');
                    return;
                }
            }
            
            if (typeof Html5Qrcode === 'undefined') {
                 notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, 'Librería de escáner no disponible', 'error');
                 return;
            }

            html5QrcodeScanner = new Html5Qrcode("reader");
        }

        const config = { fps: 10, qrbox: { width: 250, height: 250 } };

        html5QrcodeScanner.start({ facingMode: "environment" }, config, onScanSuccess, onScanFailure)
            .catch(err => {
                console.error("Error starting scanner", err);
                notifications.show(CONSTANTS.NOTIFICATIONS.ERROR, "Error al iniciar la cámara: " + err, 'error');
                scannerContainer.classList.add('hidden');
            });
    };

    const stopScanning = () => {
        if (html5QrcodeScanner && html5QrcodeScanner.isScanning) {
            html5QrcodeScanner.stop().then(() => {
                scannerContainer.classList.add('hidden');
                console.log("Scanner stopped");
            }).catch(err => {
                console.error("Failed to stop scanner", err);
                scannerContainer.classList.add('hidden'); // Force hide
            });
        } else {
            scannerContainer.classList.add('hidden');
        }
    };

    const onScanSuccess = (decodedText, decodedResult) => {
        console.log(`Code matched = ${decodedText}`, decodedResult);
        searchBarcodeInput.value = decodedText;
        stopScanning();
        notifications.show(CONSTANTS.NOTIFICATIONS.SUCCESS, "Código detectado", 'success');
        searchOFF(); // Trigger search automatically
    };

    const onScanFailure = (error) => {
        // console.warn(`Code scan error = ${error}`);
    };

    // Listeners
    if (buscarProductoInput) {
        buscarProductoInput.addEventListener('input', filterProductos);
    }

    if (btnNuevoProducto) {
        btnNuevoProducto.addEventListener('click', () => openModal());
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (formProducto) {
        formProducto.addEventListener('submit', saveProducto);
    }

    window.addEventListener('click', (e) => {
        if (modalProducto && e.target === modalProducto) {
            closeModal();
        }
    });

    if (btnAddProveedor) {
        btnAddProveedor.addEventListener('click', addProductoProveedor);
    }

    if (btnSearchOFF) {
        btnSearchOFF.addEventListener('click', searchOFF);
    }

    if (searchBarcodeInput) {
        searchBarcodeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); // Prevent form submission if inside form
                searchOFF();
            }
        });
    }

    if (btnScanBarcode) {
        btnScanBarcode.addEventListener('click', startScanning);
    }

    if (stopScanBtn) {
        stopScanBtn.addEventListener('click', stopScanning);
    }

    if (imagenInput) {
        imagenInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    if (imagePreview) imagePreview.src = e.target.result;
                    if (imagePreviewContainer) imagePreviewContainer.classList.remove('hidden');
                };
                reader.readAsDataURL(file);
            } else {
                if (imagePreviewContainer) imagePreviewContainer.classList.add('hidden');
            }
        });
    }

    // Initial Load
    loadProductos();
    loadProveedores();
}
