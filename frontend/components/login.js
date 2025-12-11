
import { api } from '../scripts/api.js';
import { notifications } from './notification.js';

/**
 * Inicializa el componente de Login.
 * Maneja la validación del formulario y la autenticación.
 */
export function init() {
  console.log('Login script initialized');

  const form = document.getElementById('form');
  const usuarioInput = document.getElementById('usuario');
  const passwordInput = document.getElementById('password');
  const errorUsuario = document.getElementById('error-usuario');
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
    // Handle navigation link manually
    const registerLink = document.querySelector('.registerLink');
    if (registerLink) {
      registerLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.App) {
          window.App.loadRoute('registro', { targetId: 'main', position: 'replace' });
        }
      });
    }

    if (form.dataset.initialized) {
      console.log('Login form already initialized');
      return;
    }
    form.dataset.initialized = 'true';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const isUsuarioValid = validateField(usuarioInput, errorUsuario, 'El usuario es obligatorio');
      const isPasswordValid = validateField(passwordInput, errorPassword, 'La contraseña es obligatoria');

      if (isUsuarioValid && isPasswordValid) {
        try {
          const credentials = {
            username: usuarioInput.value.trim(),
            password: passwordInput.value.trim()
          };

          const response = await api.post('/auth/login', credentials);

          console.log('Login successful', response);

          // Save token
          if (response.access_token) {
            localStorage.setItem('authToken', response.access_token);
            window.isAuthenticated = true;

            if (window.App) {
              window.App.loadRoute('main', { targetId: 'main', position: 'replace' })
                .then(() => {
                  window.App.loadRoute('dashboard', { targetId: 'contentArea', position: 'replace' });
                });
            }
          } else {
            throw new Error('No token received');
          }

        } catch (error) {
          console.error('Login failed:', error);

          if (error.message.includes('401') || error.message.includes('Unauthorized')) {
            notifications.show('Error', 'Usuario o contraseña incorrectos.', 'error');
          } else {
            notifications.show('Error', 'Error de conexión. Inténtalo más tarde.', 'error');
          }
        }
      }
    });

    // Real-time validation removal
    usuarioInput.addEventListener('input', () => {
      if (usuarioInput.value.trim()) {
        errorUsuario.classList.remove('active');
        usuarioInput.classList.remove('input-error');
      }
    });

    passwordInput.addEventListener('input', () => {
      if (passwordInput.value.trim()) {
        errorPassword.classList.remove('active');
        passwordInput.classList.remove('input-error');
      }
    });
  }
}
