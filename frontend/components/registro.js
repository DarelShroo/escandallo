import { api } from '../scripts/api.js';
import { notifications } from './notification.js';

/**
 * Inicializa el componente de Registro.
 * Maneja el formulario de registro de nuevos usuarios.
 */
export function init() {
    console.log('Registro script initialized');

    const form = document.getElementById('formRegistro');
    const nombreInput = document.getElementById('nombre');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    const errorNombre = document.getElementById('error-nombre');
    const errorUsername = document.getElementById('error-username');
    const errorEmail = document.getElementById('error-email');
    const errorPassword = document.getElementById('error-password');

    const validateField = (input, errorSpan, message) => {
        if (!input.value.trim()) {
            errorSpan.textContent = message;
            errorSpan.classList.add('active');
            input.classList.add('input-error');
            return false;
        } else {
            errorSpan.textContent = '';
            errorSpan.classList.remove('active');
            input.classList.remove('input-error');
            return true;
        }
    };

    if (form) {
        // Handle navigation link manually since it's inside a component
        const loginLink = document.querySelector('.registerLink');
        if (loginLink) {
            loginLink.addEventListener('click', (e) => {
                e.preventDefault();
                if (window.App) {
                    window.App.loadRoute('login', { targetId: 'main', position: 'replace' });
                }
            });
        }

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const isNombreValid = validateField(nombreInput, errorNombre, 'El nombre es obligatorio');
            const isUsernameValid = validateField(usernameInput, errorUsername, 'El usuario es obligatorio');
            const isEmailValid = validateField(emailInput, errorEmail, 'El email es obligatorio');
            const isPasswordValid = validateField(passwordInput, errorPassword, 'La contraseña es obligatoria');

            if (isNombreValid && isUsernameValid && isEmailValid && isPasswordValid) {
                if (passwordInput.value.length < 6) {
                    errorPassword.textContent = 'La contraseña debe tener al menos 6 caracteres';
                    errorPassword.classList.add('active');
                    passwordInput.classList.add('input-error');
                    return;
                }

                try {
                    const userData = {
                        nombre: nombreInput.value.trim(),
                        username: usernameInput.value.trim(),
                        email: emailInput.value.trim(),
                        password: passwordInput.value.trim()
                    };

                    const response = await api.post('/auth/register', userData);
                    console.log('Registration successful', response);
                    notifications.show('Éxito', 'Registro exitoso. Por favor inicia sesión.', 'success');

                    if (window.App) {
                        window.App.loadRoute('login', { targetId: 'main', position: 'replace' });
                    }

                } catch (error) {
                    console.error('Registration failed:', error);
                    notifications.show('Error', 'Error en el registro: ' + error.message, 'error');
                }
            }
        });

        // Real-time validation removal
        [nombreInput, usernameInput, emailInput, passwordInput].forEach(input => {
            input.addEventListener('input', () => {
                if (input.value.trim()) {
                    input.classList.remove('input-error');
                    const errorSpan = document.getElementById(`error-${input.id}`);
                    if (errorSpan) errorSpan.classList.remove('active');
                }
            });
        });
    }
}
