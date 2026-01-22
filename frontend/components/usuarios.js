import { api } from '../scripts/api.js';
import { notifications } from './notification.js';
import { showConfirm } from './confirm-modal.js';
import { Grid, h, html } from "/js/vendor/gridjs.production.es.min.js";

/**
 * Inicializa el componente de Usuarios.
 * Gestiona el listado y CRUD de usuarios (solo para administradores).
 */
export function init() {
    console.log('Usuarios component initialized');

    // State
    let usuarios = [];

    // DOM Elements
    const tablaUsuarios = document.getElementById('tablaUsuarios');
    const btnNuevoUsuario = document.getElementById('btnNuevoUsuario');
    const modalUsuario = document.getElementById('modalUsuario');
    const formUsuario = document.getElementById('formUsuario');
    const modalTitle = document.getElementById('modalTitle');
    const closeModalBtn = document.querySelector('.close-modal');

    // Inputs
    const usuarioIdInput = document.getElementById('usuarioId');
    const nombreInput = document.getElementById('nombre');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const passwordHelp = document.getElementById('passwordHelp');
    const rolInput = document.getElementById('rol');
    const activoInput = document.getElementById('activo');
    const cialInput = document.getElementById('cial_profesor');
    const numeroClaseInput = document.getElementById('numero_clase');
    const aulaInput = document.getElementById('aula');

    // Helpers
    const parseJwt = (token) => {
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            return JSON.parse(jsonPayload);
        } catch (e) {
            return null;
        }
    };

    const getCurrentRole = () => {
        const token = localStorage.getItem('authToken');
        if (!token) return null;
        const payload = parseJwt(token);
        return payload ? payload.rol : null;
    };

    const currentRole = getCurrentRole();

    // Hide "New User" button if ALUMNO
    if (currentRole === 'alumno' && btnNuevoUsuario) {
        btnNuevoUsuario.style.display = 'none';
    }

    // Functions
    const loadUsuarios = async () => {
        try {
            console.log('Calling Backend: GET /usuarios');
            usuarios = await api.get('/usuarios');
            console.log('Usuarios loaded:', usuarios);
            renderTable();
        } catch (error) {
            console.error('Error loading usuarios:', error);
            notifications.show('Error', 'Error al cargar usuarios', 'error');
        }
    };

    const renderTable = (data = usuarios) => {
        const gridElement = document.getElementById('tablaUsuarios');
        if (!gridElement) return;

        gridElement.innerHTML = '';

        const gridData = data.map(usuario => [
            usuario.nombre,
            usuario.username,
            usuario.email,
            usuario.rol,
            usuario.activo ? 'Sí' : 'No',
            usuario.id // Hidden ID at index 5
        ]);

        const columns = [
            'Nombre',
            'Usuario',
            'Email',
            'Rol',
            'Activo',
            { name: 'ID', hidden: true }
        ];

        // Only add actions column if NOT ALUMNO
        if (currentRole !== 'alumno') {
            columns.push({
                name: 'Acciones',
                formatter: (cell, row) => {
                    // ID is at index 5
                    const id = row.cells[5].data;

                    return h('div', { className: 'flex justify-end space-x-2' },
                        h('button', {
                            className: 'text-brand-red hover:text-brand-dark mr-2',
                            'aria-label': 'Editar usuario',
                            onClick: () => openModal(id)
                        }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                            h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z' })
                        )),
                        h('button', {
                            className: 'text-red-600 hover:text-red-900',
                            'aria-label': 'Eliminar usuario',
                            onClick: () => deleteUsuario(id)
                        }, h('svg', { className: 'h-5 w-5', xmlns: 'http://www.w3.org/2000/svg', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor' },
                            h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-width': '2', d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16' })
                        ))
                    );
                }
            });
        }

        new Grid({
            columns: columns,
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
                    'placeholder': 'Buscar usuarios...'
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
                th: 'px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider',
                td: 'px-6 py-4 whitespace-nowrap text-sm text-gray-700'
            }
        }).render(gridElement);
    };

    const openModal = (id = null) => {
        console.log('openModal called with id:', id);
        if (!modalUsuario) return;

        if (id) {
            // Edit Mode
            console.log('Searching for user with id:', id);
            console.log('Available users:', usuarios);
            const usuario = usuarios.find(u => u.id == id);
            console.log('Found user:', usuario);

            if (!usuario) {
                console.error('User not found!');
                return;
            }

            if (modalTitle) modalTitle.textContent = 'Editar Usuario';
            if (usuarioIdInput) usuarioIdInput.value = usuario.id;
            if (nombreInput) nombreInput.value = usuario.nombre;
            if (usernameInput) usernameInput.value = usuario.username;
            if (emailInput) emailInput.value = usuario.email;
            if (rolInput) rolInput.value = usuario.rol;
            if (activoInput) activoInput.checked = usuario.activo;

            if (cialInput) cialInput.value = usuario.cial_profesor || '';
            if (numeroClaseInput) numeroClaseInput.value = usuario.numero_clase || '';
            if (aulaInput) aulaInput.value = usuario.aula || '';

            // Password optional in edit
            if (passwordInput) {
                passwordInput.value = '';
                passwordInput.required = false;
            }
            if (passwordHelp) passwordHelp.classList.remove('hidden');

        } else {
            // Create Mode
            if (modalTitle) modalTitle.textContent = 'Nuevo Usuario';
            if (formUsuario) formUsuario.reset();
            if (usuarioIdInput) usuarioIdInput.value = '';

            // Default active
            if (activoInput) activoInput.checked = true;

            // Password required in create
            if (passwordInput) passwordInput.required = true;
            if (passwordHelp) passwordHelp.classList.add('hidden');
        }
        modalUsuario.classList.remove('hidden');
    };

    const closeModal = () => {
        if (modalUsuario) {
            modalUsuario.classList.add('hidden');
        }
    };

    const saveUsuario = async (e) => {
        e.preventDefault();

        const id = usuarioIdInput.value;
        const newRole = rolInput.value;

        const data = {
            nombre: nombreInput.value.trim(),
            username: usernameInput.value.trim(),
            email: emailInput.value.trim(),
            activo: activoInput.checked,
            cial_profesor: cialInput.value.trim() || null,
            numero_clase: numeroClaseInput.value.trim() || null,
            aula: aulaInput.value.trim() || null
        };

        if (passwordInput.value) {
            data.password = passwordInput.value;
        }

        try {
            let savedUser;
            if (id) {
                // Update
                console.log(`Calling Backend: PATCH /usuarios/${id}`, data);
                savedUser = await api.request(`/usuarios/${id}`, 'PATCH', data);

                // Check if role changed
                const currentUser = usuarios.find(u => u.id == id);
                if (currentUser && currentUser.rol !== newRole) {
                    console.log(`Updating Role: PATCH /usuarios/${id}/rol`, { rol: newRole });
                    await api.request(`/usuarios/${id}/rol`, 'PATCH', { rol: newRole });
                }

            } else {
                // Create
                console.log('Calling Backend: POST /usuarios', data);
                savedUser = await api.post('/usuarios', data);

                // If role is not default (ALUMNO), update it
                if (newRole !== 'alumno') {
                    console.log(`Updating Role: PATCH /usuarios/${savedUser.id}/rol`, { rol: newRole });
                    await api.request(`/usuarios/${savedUser.id}/rol`, 'PATCH', { rol: newRole });
                }
            }
            closeModal();
            loadUsuarios();
            notifications.show('Éxito', 'Usuario guardado correctamente', 'success');
        } catch (error) {
            console.error('Error saving usuario:', error);
            notifications.show('Error', 'Error al guardar el usuario', 'error');
        }
    };

    const deleteUsuario = async (id) => {
        const confirmed = await showConfirm('Eliminar Usuario', '¿Estás seguro de eliminar este usuario?');
        if (!confirmed) return;

        try {
            console.log(`Calling Backend: DELETE /usuarios/${id}`);
            await api.delete(`/usuarios/${id}`);
            loadUsuarios();
            notifications.show('Éxito', 'Usuario eliminado correctamente', 'success');
        } catch (error) {
            console.error('Error deleting usuario:', error);
            notifications.show('Error', 'Error al eliminar el usuario', 'error');
        }
    };

    // Event Listeners
    if (btnNuevoUsuario) {
        btnNuevoUsuario.addEventListener('click', () => openModal());
    }

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }

    if (formUsuario) {
        formUsuario.addEventListener('submit', saveUsuario);
    }

    window.addEventListener('click', (e) => {
        if (modalUsuario && e.target === modalUsuario) {
            closeModal();
        }
    });

    // Initial Load
    loadUsuarios();
}
