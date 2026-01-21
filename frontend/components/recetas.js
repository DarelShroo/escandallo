import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { accessibilityManager } from '../scripts/accessibility.js';

/**
 * Inicializa el componente de Recetas.
 * Gestiona el listado, creación, edición y eliminación de recetas, incluyendo ingredientes.
 */
export function init() {
    console.log('Recetas component initialized');

    // DOM Elements
    const btnNuevaReceta = document.getElementById('btnNuevaReceta');
    const modalReceta = document.getElementById('modalReceta');
    const formReceta = document.getElementById('formReceta');
    const modalTitle = document.getElementById('modalTitleReceta');
    const closeModalBtn = document.querySelector('.close-modal');
    const buscarRecetaInput = document.getElementById('buscarReceta');
    const listaRecetas = document.getElementById('listaRecetas');
    const ingredientesContainer = document.getElementById('ingredientesContainer');
    const btnAddIngrediente = document.getElementById('btnAddIngrediente');
    const paginationContainer = document.getElementById('paginationContainer');

    // Inputs
    const recetaIdInput = document.getElementById('recetaId');
    const nombreInput = document.getElementById('nombreReceta');
    const instruccionesInput = document.getElementById('instrucciones');
    const tiempoValorInput = document.getElementById('tiempoValor');
    const tiempoUnidadInput = document.getElementById('tiempoUnidad');
    const dificultadInput = document.getElementById('dificultad');

    // State
    let recetas = [];
    let productos = [];
    let currentPage = 1;
    const itemsPerPage = 5;

    // Functions
    const loadProductos = async () => {
        try {
            productos = await api.get('/productos');
        } catch (error) {
            console.error('Error loading productos:', error);
        }
    };

    const loadRecetas = async () => {
        try {
            const data = await api.get('/recetas');
            recetas = data;
            currentPage = 1; // Reset to first page on reload
            renderRecetas();
        } catch (error) {
            console.error('Error loading recetas:', error);
            notifications.show('Error', 'No se pudieron cargar las recetas', 'error');
        }
    };

    const renderRecetas = (filteredRecetas = null) => {
        if (!listaRecetas) return;
        listaRecetas.innerHTML = '';

        const recetasToDisplay = filteredRecetas || recetas;
        const totalItems = recetasToDisplay.length;
        const totalPages = Math.ceil(totalItems / itemsPerPage);

        // Adjust current page if out of bounds
        if (currentPage > totalPages) currentPage = totalPages || 1;

        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const currentRecetas = recetasToDisplay.slice(startIndex, endIndex);

        if (currentRecetas.length === 0) {
            listaRecetas.innerHTML = '<li class="px-4 py-4 sm:px-6 text-center text-gray-700">No hay recetas encontradas</li>';
            renderPagination(0, 0);
            return;
        }

        currentRecetas.forEach(receta => {
            const li = document.createElement('li');

            // Determine badge color based on difficulty
            let badgeColor = 'bg-gray-100 text-gray-800';
            if (receta.dificultad === 'Fácil') badgeColor = 'bg-green-100 text-green-800';
            else if (receta.dificultad === 'Media') badgeColor = 'bg-yellow-100 text-yellow-800';
            else if (receta.dificultad === 'Difícil') badgeColor = 'bg-red-100 text-red-800';

            // Format ingredients list
            let ingredientesText = 'Sin ingredientes listados';
            if (receta.ingredientes && Array.isArray(receta.ingredientes) && receta.ingredientes.length > 0) {
                ingredientesText = receta.ingredientes.map(i => {
                    const prodName = i.producto ? `${i.producto.nombre} (${i.producto.marca || ''})` : 'Producto desconocido';
                    return `${prodName}: ${i.cantidad} ${i.unidad}`;
                }).join(', ');
            } else if (typeof receta.ingredientes === 'string') {
                // Fallback for old data
                ingredientesText = receta.ingredientes;
            }

            li.innerHTML = `
                <div class="px-4 py-4 sm:px-6">
                  <div class="flex items-center justify-between">
                    <p class="text-sm font-medium text-brand-red truncate">
                      ${receta.nombre}
                    </p>
                    <div class="ml-2 flex-shrink-0 flex">
                      <p class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${badgeColor}">
                        ${receta.dificultad || 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div class="mt-2 sm:flex sm:justify-between">
                    <div class="sm:flex">
                      <p class="flex items-center text-sm text-gray-900">
                        <!-- HeroIcon: clock -->
                        <svg class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                            clip-rule="evenodd" />
                        </svg>
                        ${receta.tiempo || 'N/A'}
                      </p>
                      <p class="mt-2 flex items-center text-sm text-gray-900 sm:mt-0 sm:ml-6 truncate max-w-xs">
                        <!-- HeroIcon: shopping-bag -->
                        <svg class="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd"
                            d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z"
                            clip-rule="evenodd" />
                        </svg>
                        ${ingredientesText}
                      </p>
                    </div>
                    <div class="mt-2 flex items-center text-sm text-gray-700 sm:mt-0">
                      <button class="text-brand-red hover:text-brand-dark mr-4 btn-editar" data-id="${receta.id}" aria-label="Editar receta">
                        <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                      </button>
                      <button class="text-red-600 hover:text-red-900 btn-eliminar" data-id="${receta.id}" aria-label="Eliminar receta">
                        <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
            `;
            listaRecetas.appendChild(li);
        });

        renderPagination(totalItems, totalPages);

        // Add event listeners to buttons
        document.querySelectorAll('.btn-editar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                openModal(id);
            });
        });

        document.querySelectorAll('.btn-eliminar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                deleteReceta(id);
            });
        });
    };

    const renderPagination = (totalItems, totalPages) => {
        if (!paginationContainer) return;

        if (totalPages <= 1) {
            paginationContainer.classList.add('hidden');
            return;
        }

        paginationContainer.classList.remove('hidden');
        paginationContainer.innerHTML = '';

        // Info text
        const startItem = (currentPage - 1) * itemsPerPage + 1;
        const endItem = Math.min(currentPage * itemsPerPage, totalItems);

        const infoDiv = document.createElement('div');
        infoDiv.innerHTML = `
            <p class="text-sm text-gray-900">
                Mostrando <span class="font-medium">${startItem}</span> a <span class="font-medium">${endItem}</span> de <span class="font-medium">${totalItems}</span> resultados
            </p>
        `;

        // Buttons
        const nav = document.createElement('nav');
        nav.className = 'relative z-0 inline-flex rounded-md shadow-sm -space-x-px';
        nav.setAttribute('aria-label', 'Pagination');

        // Previous
        const prevBtn = document.createElement('button');
        prevBtn.className = `relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'}`;
        prevBtn.innerHTML = `
            <span class="sr-only">Anterior</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
        `;
        prevBtn.disabled = currentPage === 1;
        prevBtn.onclick = () => {
            if (currentPage > 1) {
                currentPage--;
                renderRecetas();
            }
        };
        nav.appendChild(prevBtn);

        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === i ? 'z-10 bg-brand-red border-brand-red text-white' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => {
                currentPage = i;
                renderRecetas();
            };
            nav.appendChild(pageBtn);
        }

        // Next
        const nextBtn = document.createElement('button');
        nextBtn.className = `relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'}`;
        nextBtn.innerHTML = `
            <span class="sr-only">Siguiente</span>
            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
            </svg>
        `;
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.onclick = () => {
            if (currentPage < totalPages) {
                currentPage++;
                renderRecetas();
            }
        };
        nav.appendChild(nextBtn);

        paginationContainer.appendChild(infoDiv);
        paginationContainer.appendChild(nav);
    };

    const unitOptions = ['kg', 'g', 'l', 'ml', 'unidad', 'paq'];

    const addIngredientRow = (ingrediente = null) => {
        const row = document.createElement('div');
        row.className = 'flex items-center space-x-2 ingredient-row mb-2';

        // Product Select
        const select = document.createElement('select');
        select.className = 'ingredient-product focus:ring-brand-red focus:border-brand-red block w-full shadow-sm sm:text-sm border-gray-300 rounded-md';
        select.setAttribute('aria-label', 'Seleccionar ingrediente');
        select.required = true;
        select.innerHTML = '<option value="">Seleccionar producto</option>';
        productos.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.nombre} (${p.marca || ''})`;
            if (ingrediente && ingrediente.producto && ingrediente.producto.id === p.id) option.selected = true;
            select.appendChild(option);
        });

        // Quantity Input
        const qtyInput = document.createElement('input');
        qtyInput.type = 'number';
        qtyInput.placeholder = 'Cant.';
        qtyInput.step = '0.01';
        qtyInput.required = true;
        qtyInput.setAttribute('aria-label', 'Cantidad de ingrediente');
        qtyInput.className = 'ingredient-quantity focus:ring-brand-red focus:border-brand-red block w-24 shadow-sm sm:text-sm border-gray-300 rounded-md';
        if (ingrediente) qtyInput.value = ingrediente.cantidad;

        // Unit Select
        const unitSelect = document.createElement('select');
        unitSelect.className = 'ingredient-unit focus:ring-brand-red focus:border-brand-red block w-24 shadow-sm sm:text-sm border-gray-300 rounded-md';
        unitSelect.setAttribute('aria-label', 'Unidad de medida');
        unitSelect.required = true;

        unitOptions.forEach(unit => {
            const option = document.createElement('option');
            option.value = unit;
            option.textContent = unit;
            if (ingrediente && ingrediente.unidad === unit) option.selected = true;
            unitSelect.appendChild(option);
        });

        // Delete Button
        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'text-red-600 hover:text-red-900 ml-2';
        deleteBtn.setAttribute('aria-label', 'Eliminar ingrediente');
        deleteBtn.innerHTML = '<svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>';
        deleteBtn.onclick = () => row.remove();

        row.appendChild(select);
        row.appendChild(qtyInput);
        row.appendChild(unitSelect);
        row.appendChild(deleteBtn);

        ingredientesContainer.appendChild(row);
    };

    const openModal = async (id = null) => {
        if (!modalReceta) return;

        // Clear ingredients
        ingredientesContainer.innerHTML = '';

        if (id) {
            if (modalTitle) modalTitle.textContent = 'Editar Receta';
            try {
                const receta = await api.get(`/recetas/${id}`);
                if (recetaIdInput) recetaIdInput.value = receta.id;
                if (nombreInput) nombreInput.value = receta.nombre;
                if (instruccionesInput) instruccionesInput.value = receta.instrucciones;

                // Parse time
                if (receta.tiempo) {
                    const [val, unit] = receta.tiempo.split(' ');
                    if (tiempoValorInput) tiempoValorInput.value = val || '';
                    if (tiempoUnidadInput) tiempoUnidadInput.value = unit || 'Minutos';
                } else {
                    if (tiempoValorInput) tiempoValorInput.value = '';
                    if (tiempoUnidadInput) tiempoUnidadInput.value = 'Minutos';
                }

                if (dificultadInput) dificultadInput.value = receta.dificultad;

                // Populate ingredients
                if (receta.ingredientes && Array.isArray(receta.ingredientes)) {
                    receta.ingredientes.forEach(ing => addIngredientRow(ing));
                }
            } catch (error) {
                console.error('Error fetching receta details:', error);
                notifications.show('Error', 'No se pudieron cargar los detalles de la receta', 'error');
                return;
            }
        } else {
            if (modalTitle) modalTitle.textContent = 'Nueva Receta';
            if (formReceta) formReceta.reset();
            if (recetaIdInput) recetaIdInput.value = '';
            if (tiempoUnidadInput) tiempoUnidadInput.value = 'Minutos'; // Default
            // Add one empty row by default
            addIngredientRow();
        }
        modalReceta.classList.remove('hidden');
        accessibilityManager.enableDirectionalNavigation(modalReceta);
        
        setTimeout(() => {
            if (nombreInput) nombreInput.focus();
        }, 100);
    };

    const closeModal = () => {
        if (modalReceta) {
            modalReceta.classList.add('hidden');
        }
    };

    const saveReceta = async (e) => {
        e.preventDefault();

        // Collect ingredients
        const ingredientRows = document.querySelectorAll('.ingredient-row');
        const ingredients = [];
        ingredientRows.forEach(row => {
            const productoId = row.querySelector('.ingredient-product').value;
            const cantidad = parseFloat(row.querySelector('.ingredient-quantity').value);
            const unidad = row.querySelector('.ingredient-unit').value;

            if (productoId && cantidad && unidad) {
                ingredients.push({ productoId, cantidad, unidad });
            }
        });

        const tiempo = `${tiempoValorInput.value} ${tiempoUnidadInput.value}`;

        const recetaData = {
            nombre: nombreInput.value,
            ingredientes: ingredients,
            instrucciones: instruccionesInput.value,
            tiempo: tiempo,
            dificultad: dificultadInput.value
        };

        const id = recetaIdInput.value;

        try {
            if (id) {
                await api.request(`/recetas/${id}`, 'PATCH', recetaData);
                notifications.show('Éxito', 'Receta actualizada correctamente', 'success');
            } else {
                await api.post('/recetas', recetaData);
                notifications.show('Éxito', 'Receta creada correctamente', 'success');
            }
            closeModal();
            loadRecetas();
        } catch (error) {
            console.error('Error saving receta:', error);
            notifications.show('Error', 'No se pudo guardar la receta', 'error');
        }
    };

    const deleteReceta = async (id) => {
        if (confirm('¿Estás seguro de que deseas eliminar esta receta?')) {
            try {
                await api.delete(`/recetas/${id}`);
                notifications.show('Éxito', 'Receta eliminada correctamente', 'success');
                loadRecetas();
            } catch (error) {
                console.error('Error deleting receta:', error);
                notifications.show('Error', 'No se pudo eliminar la receta', 'error');
            }
        }
    };

    // Event Listeners
    if (btnNuevaReceta) {
        btnNuevaReceta.addEventListener('click', () => openModal());
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (formReceta) {
        formReceta.addEventListener('submit', saveReceta);
    }

    if (btnAddIngrediente) {
        btnAddIngrediente.addEventListener('click', () => addIngredientRow());
    }

    if (buscarRecetaInput) {
        buscarRecetaInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const filteredRecetas = recetas.filter(receta =>
                receta.nombre.toLowerCase().includes(searchTerm)
            );
            // Note: Searching by ingredient name is harder now because ingredients are objects.
            // We could map over ingredients to check product names if needed.
            renderRecetas(filteredRecetas);
        });
    }

    window.addEventListener('click', (e) => {
        if (modalReceta && e.target === modalReceta) {
            closeModal();
        }
    });

    // Initial load
    loadProductos();
    loadRecetas();
}
