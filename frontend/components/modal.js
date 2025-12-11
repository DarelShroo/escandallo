
/**
 * Inicializa la lógica básica de modales.
 */
export function init() {
    initModal();
}

const initModal = () => {
    const modal = document.getElementById('modalProducto'); // Generic modal ID? Or specific? dashboard.js used 'modalProducto' for both.
    const cerrarBtns = document.querySelectorAll('.cerrar');

    if (modal) {
        // Cerrar modal con botones
        cerrarBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        });

        // Cerrar modal al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
};
