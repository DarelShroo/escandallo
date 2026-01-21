import { accessibilityManager } from '../scripts/accessibility.js';

let modalElement = null;
let confirmResolve = null;
let previouslyFocusedElement = null;

const createModal = () => {
    const div = document.createElement('div');
    div.innerHTML = `
<div id="modalConfirm" class="fixed inset-0 z-[60] overflow-y-auto hidden" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full" role="document">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                    <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10" aria-hidden="true">
                        <!-- HeroIcon: exclamation -->
                        <svg class="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                        <h2 class="text-lg leading-6 font-medium text-gray-900" id="modalConfirmTitle">Confirmación</h2>
                        <div class="mt-2">
                            <p class="text-sm text-gray-900" id="modalConfirmMessage">¿Estás seguro?</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button type="button" id="btnConfirmYes" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm" aria-label="Confirmar acción">
                    Sí, confirmar
                </button>
                <button type="button" id="btnConfirmNo" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-900 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm" aria-label="Cancelar">
                    Cancelar
                </button>
            </div>
        </div>
    </div>
</div>
    `;
    document.body.appendChild(div);
    modalElement = document.getElementById('modalConfirm');

    // Configurar accesibilidad
    accessibilityManager.makeDialogAccessible(modalElement);
};

const closeModal = () => {
    if (modalElement) {
        modalElement.classList.add('hidden');
        accessibilityManager.deactivateFocusTrap(modalElement);
        accessibilityManager.announce('Confirmación cancelada');
    }
};

/**
 * Muestra un modal de confirmación con accesibilidad completa.
 * @param {string} title - Título del modal.
 * @param {string} message - Mensaje de confirmación.
 * @returns {Promise<boolean>} Promesa que se resuelve con true si se confirma, false si se cancela.
 */
export const showConfirm = (title, message) => {
    if (!modalElement) {
        createModal();
    }

    // Guardar elemento previamente enfocado
    previouslyFocusedElement = document.activeElement;

    // Actualizar contenido
    document.getElementById('modalConfirmTitle').textContent = title;
    document.getElementById('modalConfirmMessage').textContent = message;

    // Mostrar modal
    modalElement.classList.remove('hidden');
    modalElement.style.display = 'block';

    // Anunciar apertura
    accessibilityManager.announce(`Diálogo de confirmación: ${title}`);

    // Crear nueva promesa con manejadores frescos
    return new Promise((resolve) => {
        const btnYes = document.getElementById('btnConfirmYes');
        const btnNo = document.getElementById('btnConfirmNo');

        const handleYes = () => {
            closeModal();
            btnYes.removeEventListener('click', handleYes);
            btnNo.removeEventListener('click', handleNo);
            handleEscape.remove();
            resolve(true);
        };

        const handleNo = () => {
            closeModal();
            btnYes.removeEventListener('click', handleYes);
            btnNo.removeEventListener('click', handleNo);
            handleEscape.remove();
            resolve(false);
        };

        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                handleNo();
            }
        };
        handleEscape.remove = () => {
            document.removeEventListener('keydown', handleEscape);
        };

        // Limpiar listeners anteriores clonando elementos
        const newBtnYes = btnYes.cloneNode(true);
        const newBtnNo = btnNo.cloneNode(true);
        btnYes.replaceWith(newBtnYes);
        btnNo.replaceWith(newBtnNo);

        // Obtener referencias nuevas
        const freshBtnYes = document.getElementById('btnConfirmYes');
        const freshBtnNo = document.getElementById('btnConfirmNo');

        // Agregar listeners
        freshBtnYes.addEventListener('click', handleYes);
        freshBtnNo.addEventListener('click', handleNo);
        document.addEventListener('keydown', handleEscape);

        // Activar focus trap
        accessibilityManager.activateFocusTrap(modalElement);

        // Enfocar primer botón
        setTimeout(() => {
            freshBtnYes.focus();
        }, 0);
    });
};
