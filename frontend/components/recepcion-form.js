import { api } from '../scripts/api.js';
import { notifications } from './notification.js';

/**
 * Inicializa el formulario de recepción de pedidos.
 * Carga los detalles del pedido y permite registrar la recepción de productos.
 */
export async function init() {
    const id = localStorage.getItem('recepcion_pedido_id');
    if (!id) {
        console.warn('No pedido ID found for reception');
        if (window.App) window.App.loadRoute('recepcion', { targetId: 'contentArea' });
        return;
    }

    // Bind back button
    const btnVolver = document.getElementById('btn-volver-lista');
    if (btnVolver) {
        btnVolver.onclick = () => {
            if (window.App) window.App.loadRoute('recepcion', { targetId: 'contentArea' });
        };
    }

    try {
        const pedido = await api.get(`/pedidos/${id}`);

        document.getElementById('pedido-id-display').textContent = pedido.id;
        document.getElementById('fecha-pedido').textContent = new Date(pedido.fecha_pedido).toLocaleDateString();
        document.getElementById('proveedor-nombre').textContent = pedido.usuario ? pedido.usuario.nombre : 'N/A'; // Adjust if supplier info is elsewhere

        const tbody = document.querySelector('#tabla-productos-recepcion tbody');
        if (tbody) {
            tbody.innerHTML = pedido.pedidoProductos.map(pp => `
                <tr data-id="${pp.id}">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pp.productoProveedor?.producto?.nombre || 'Producto desconocido'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${pp.cantidad}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <input type="number" class="input-cantidad-recibida focus:ring-brand-red focus:border-brand-red block w-full sm:text-sm border-gray-300 rounded-md text-gray-900" 
                               value="${pp.cantidad}" min="0" max="${pp.cantidad}" step="0.01">
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <input type="text" class="input-observaciones focus:ring-brand-red focus:border-brand-red block w-full sm:text-sm border-gray-300 rounded-md text-gray-900" placeholder="Observaciones">
                    </td>
                </tr>
            `).join('');
        }

        const form = document.getElementById('form-recepcion');
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();

                const productos = [];
                const rows = tbody.querySelectorAll('tr');
                rows.forEach(row => {
                    const idPedidoProducto = row.dataset.id;
                    const cantidadRecibida = parseFloat(row.querySelector('.input-cantidad-recibida').value);
                    const observaciones = row.querySelector('.input-observaciones').value;

                    productos.push({
                        idPedidoProducto,
                        cantidadRecibida,
                        observaciones
                    });
                });

                const observacionesGenerales = document.getElementById('observaciones-generales').value;

                // Get current user ID (assuming it's in localStorage or decoded from token)
                // For now, we might need to parse the token or just send a placeholder if backend extracts it from token
                // The DTO requires idUsuarioReceptor.
                // Let's try to get it from a global user object if available, or decode token.
                // Assuming window.currentUser or similar exists, or we need to decode.
                // If not available, we might fail.
                // Let's assume the backend *should* get it from the token, but the DTO asks for it explicitly.
                // I'll check if I can get it from localStorage 'user' object if saved.

                let idUsuarioReceptor = null;

                // Try to get from localStorage 'user' object first
                const userStr = localStorage.getItem('user');
                if (userStr) {
                    try {
                        const user = JSON.parse(userStr);
                        idUsuarioReceptor = user.id;
                    } catch (e) { }
                }

                // If not found, try to decode from token
                if (!idUsuarioReceptor) {
                    const token = localStorage.getItem('authToken');
                    if (token) {
                        try {
                            const base64Url = token.split('.')[1];
                            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                            }).join(''));
                            const payload = JSON.parse(jsonPayload);
                            idUsuarioReceptor = payload.sub; // 'sub' usually holds the ID in NestJS JWT
                        } catch (e) {
                            console.error('Error decoding token:', e);
                        }
                    }
                }

                // Fallback or error if no user
                if (!idUsuarioReceptor) {
                    notifications.show('Error', 'No se pudo identificar al usuario actual. Por favor, inicia sesión nuevamente.', 'error');
                    return;
                }

                const payload = {
                    idPedido: id,
                    idUsuarioReceptor,
                    fechaRecepcion: new Date().toISOString().split('T')[0],
                    observaciones: observacionesGenerales,
                    productos
                };

                try {
                    await api.post('/recepciones', payload);
                    notifications.show('Éxito', 'Recepción creada exitosamente', 'success');
                    window.App.loadRoute('recepcion', { targetId: 'contentArea' });
                } catch (err) {
                    console.error('Error creating recepcion:', err);
                    if (err.message && err.message.includes('foreign key constraint') && err.message.includes('usuario')) {
                        notifications.show('Error', 'Sesión inválida. Por favor, inicia sesión nuevamente.', 'error');
                        localStorage.removeItem('authToken');
                        localStorage.removeItem('user');
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                    } else {
                        notifications.show('Error', 'Error al crear la recepción: ' + err.message, 'error');
                    }
                }
            };
        }

    } catch (error) {
        console.error('Error loading pedido details:', error);
        notifications.show('Error', 'Error al cargar los detalles del pedido', 'error');
    }
}
