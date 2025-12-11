
let modalElement = null;
let confirmResolve = null;

const createModal = () => {
    const div = document.createElement('div');
    div.innerHTML = `
<div id="modalConfirm" class="fixed inset-0 z-[60] overflow-y-auto hidden" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>
        <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        <div class="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
            <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                    <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                        <!-- HeroIcon: exclamation -->
                        <svg class="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                        <h3 class="text-lg leading-6 font-medium text-gray-900" id="modalConfirmTitle">Confirmación</h3>
                        <div class="mt-2">
                            <p class="text-sm text-gray-500" id="modalConfirmMessage">¿Estás seguro?</p>
                        </div>
                    </div>
                </div>
            </div>
            <div class="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button type="button" id="btnConfirmYes" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm">
                    Sí, confirmar
                </button>
                <button type="button" id="btnConfirmNo" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                    Cancelar
                </button>
            </div>
        </div>
    </div>
</div>
    `;
    document.body.appendChild(div);
    modalElement = document.getElementById('modalConfirm');

    document.getElementById('btnConfirmYes').addEventListener('click', () => {
        console.log('[CONFIRM] Yes button clicked');
        closeModal();
        if (confirmResolve) {
            console.log('[CONFIRM] Resolving with true');
            confirmResolve(true);
            confirmResolve = null;
        } else {
            console.error('[CONFIRM] No confirmResolve function!');
        }
    });

    document.getElementById('btnConfirmNo').addEventListener('click', () => {
        console.log('[CONFIRM] No button clicked');
        closeModal();
        if (confirmResolve) {
            console.log('[CONFIRM] Resolving with false');
            confirmResolve(false);
            confirmResolve = null;
        } else {
            console.error('[CONFIRM] No confirmResolve function!');
        }
    });
};

const closeModal = () => {
    if (modalElement) {
        modalElement.classList.add('hidden');
    }
};

/**
 * Muestra un modal de confirmación.
 * @param {string} title - Título del modal.
 * @param {string} message - Mensaje de confirmación.
 * @returns {Promise<boolean>} Promesa que se resuelve con true si se confirma, false si se cancela.
 */
export const showConfirm = (title, message) => {
    console.log('[CONFIRM] showConfirm called with title:', title);
    if (!modalElement) {
        console.log('[CONFIRM] Creating modal for first time');
        createModal();
    }

    // Reset any previous resolve function
    confirmResolve = null;

    document.getElementById('modalConfirmTitle').textContent = title;
    document.getElementById('modalConfirmMessage').textContent = message;

    modalElement.classList.remove('hidden');
    console.log('[CONFIRM] Modal should now be visible');

    // Create new promise with fresh event handlers
    return new Promise((resolve) => {
        console.log('[CONFIRM] Setting up new promise with fresh handlers');

        const btnYes = document.getElementById('btnConfirmYes');
        const btnNo = document.getElementById('btnConfirmNo');

        // Define handlers that will auto-cleanup
        const handleYes = () => {
            console.log('[CONFIRM] Yes button clicked');
            closeModal();
            console.log('[CONFIRM] Resolving with true');
            btnYes.removeEventListener('click', handleYes);
            btnNo.removeEventListener('click', handleNo);
            resolve(true);
        };

        const handleNo = () => {
            console.log('[CONFIRM] No button clicked');
            closeModal();
            console.log('[CONFIRM] Resolving with false');
            btnYes.removeEventListener('click', handleYes);
            btnNo.removeEventListener('click', handleNo);
            resolve(false);
        };

        // Remove any old listeners and add new ones
        btnYes.replaceWith(btnYes.cloneNode(true));
        btnNo.replaceWith(btnNo.cloneNode(true));

        // Get the fresh elements after replacing
        const freshBtnYes = document.getElementById('btnConfirmYes');
        const freshBtnNo = document.getElementById('btnConfirmNo');

        freshBtnYes.addEventListener('click', handleYes);
        freshBtnNo.addEventListener('click', handleNo);

        console.log('[CONFIRM] Fresh event listeners attached');
    });
};
