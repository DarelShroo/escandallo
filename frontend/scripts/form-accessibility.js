/**
 * Mejoras de accesibilidad para formularios
 * Proporciona funcionalidades de validación, errores y navegación accesibles
 */

import { accessibilityManager } from './accessibility.js';

export class FormAccessibility {
  constructor(form) {
    this.form = form;
    this.init();
  }

  init() {
    this.setupFormStructure();
    this.setupInputAccessibility();
    this.setupValidationAccessibility();
    this.setupButtonAccessibility();
    this.setupKeyboardNavigation();
  }

  /**
   * Configura la estructura ARIA del formulario
   */
  setupFormStructure() {
    // Asegur ar que sea un form
    if (!this.form.hasAttribute('role')) {
      this.form.setAttribute('role', 'form');
    }

    // Buscar leyenda o título
    const legend = this.form.querySelector('legend');
    const title = this.form.querySelector('h1, h2, h3');

    if (title && !this.form.hasAttribute('aria-labelledby')) {
      const titleId = accessibilityManager.generateId(title);
      this.form.setAttribute('aria-labelledby', titleId);
    } else if (legend && !this.form.hasAttribute('aria-labelledby')) {
      const legendId = accessibilityManager.generateId(legend);
      this.form.setAttribute('aria-labelledby', legendId);
    }
  }

  /**
   * Configura accesibilidad de inputs
   */
  setupInputAccessibility() {
    const inputs = this.form.querySelectorAll('input, textarea, select');

    inputs.forEach((input) => {
      const inputId = accessibilityManager.generateId(input);

      // Buscar label asociado
      let label = this.form.querySelector(`label[for="${inputId}"]`);

      if (!label) {
        // Si no hay label, usar placeholder o crear aria-label
        const placeholder = input.getAttribute('placeholder');
        const ariaLabel = input.getAttribute('aria-label');

        if (!ariaLabel && placeholder) {
          input.setAttribute('aria-label', placeholder);
        } else if (!ariaLabel) {
          // Crear etiqueta oculta
          const autoLabel = input.name || `input-${inputId}`;
          input.setAttribute('aria-label', autoLabel);
        }
      } else {
        // Asegurar que label tiene for attribute
        label.setAttribute('for', inputId);
      }

      // Configurar tipo de input
      if (input.type === 'text' && input.hasAttribute('data-type')) {
        const dataType = input.getAttribute('data-type');
        if (dataType === 'email') {
          input.setAttribute('type', 'email');
          input.setAttribute('inputmode', 'email');
        } else if (dataType === 'phone') {
          input.setAttribute('type', 'tel');
          input.setAttribute('inputmode', 'tel');
        } else if (dataType === 'number') {
          input.setAttribute('type', 'number');
          input.setAttribute('inputmode', 'numeric');
        }
      }

      // Requerido
      if (input.hasAttribute('required')) {
        input.setAttribute('aria-required', 'true');
        const label = this.form.querySelector(`label[for="${inputId}"]`);
        if (label && !label.querySelector('.required-marker')) {
          const marker = document.createElement('span');
          marker.className = 'required-marker';
          marker.setAttribute('aria-label', 'requerido');
          marker.textContent = ' *';
          label.appendChild(marker);
        }
      }

      // Deshabilitado
      if (input.hasAttribute('disabled')) {
        input.setAttribute('aria-disabled', 'true');
      }

      // Mensaje de ayuda
      const helpText = input.parentElement.querySelector('.help-text, .form-text, [aria-describedby]');
      if (helpText && !input.hasAttribute('aria-describedby')) {
        const helpId = accessibilityManager.generateId(helpText);
        input.setAttribute('aria-describedby', helpId);
      }

      // Agregar listeners para validación en tiempo real
      input.addEventListener('change', () => {
        this.validateInput(input);
      });

      input.addEventListener('blur', () => {
        this.validateInput(input);
      });
    });
  }

  /**
   * Configura accesibilidad de validación
   */
  setupValidationAccessibility() {
    const inputs = this.form.querySelectorAll('input, textarea, select');

    inputs.forEach((input) => {
      // Contenedor para mensajes de error
      let errorContainer = input.nextElementSibling;
      if (!errorContainer || !errorContainer.classList.contains('error-message')) {
        errorContainer = document.createElement('div');
        errorContainer.className = 'error-message';
        errorContainer.setAttribute('role', 'alert');
        errorContainer.setAttribute('aria-live', 'polite');
        errorContainer.style.display = 'none';
        input.parentElement.insertBefore(errorContainer, input.nextSibling);
      }

      errorContainer.setAttribute('id', `error-${input.id || input.name}`);

      // Asociar con input
      if (!input.hasAttribute('aria-describedby')) {
        input.setAttribute('aria-describedby', errorContainer.id);
      } else {
        const current = input.getAttribute('aria-describedby');
        input.setAttribute('aria-describedby', `${current} ${errorContainer.id}`);
      }
    });
  }

  /**
   * Configura accesibilidad de botones
   */
  setupButtonAccessibility() {
    const buttons = this.form.querySelectorAll('button, input[type="submit"], input[type="reset"]');

    buttons.forEach((btn) => {
      btn.setAttribute('type', btn.getAttribute('type') || 'button');

      // Asegurar que tenga aria-label o texto visible
      if (!btn.textContent.trim() && !btn.hasAttribute('aria-label')) {
        const ariaLabel = btn.getAttribute('value') || 'Button';
        btn.setAttribute('aria-label', ariaLabel);
      }

      // Indicar si es un botón primario
      if (btn.classList.contains('btn-primary') || btn.type === 'submit') {
        btn.setAttribute('aria-label', `${btn.textContent.trim()} (botón principal del formulario)`);
      }
    });
  }

  /**
   * Configura navegación por teclado
   */
  setupKeyboardNavigation() {
    const focusableElements = accessibilityManager.getFocusableElements(this.form);

    // Permitir navegación con Tab/Shift+Tab
    this.form.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        // Tab maneja la navegación automáticamente
        return;
      }

      // Ctrl+Enter para submit
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const submitBtn = this.form.querySelector('button[type="submit"], input[type="submit"]');
        if (submitBtn) {
          e.preventDefault();
          submitBtn.click();
        }
      }

      // Alt+R para reset
      if (e.altKey && e.key === 'r') {
        const resetBtn = this.form.querySelector('button[type="reset"], input[type="reset"]');
        if (resetBtn) {
          e.preventDefault();
          resetBtn.click();
        }
      }
    });
  }

  /**
   * Valida un input individual
   */
  validateInput(input) {
    const errorContainer = document.getElementById(`error-${input.id || input.name}`);
    let isValid = true;
    let errorMessage = '';

    // Validación personalizada
    if (input.hasAttribute('pattern')) {
      const pattern = new RegExp(input.getAttribute('pattern'));
      if (input.value && !pattern.test(input.value)) {
        isValid = false;
        errorMessage = input.getAttribute('data-pattern-error') || 'Formato inválido';
      }
    }

    // Validación de email
    if (input.type === 'email' && input.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(input.value)) {
        isValid = false;
        errorMessage = 'Correo electrónico inválido';
      }
    }

    // Validación de teléfono
    if (input.type === 'tel' && input.value) {
      const phoneRegex = /^[0-9+\-\s()]+$/;
      if (!phoneRegex.test(input.value)) {
        isValid = false;
        errorMessage = 'Teléfono inválido';
      }
    }

    // Validación de longitud
    if (input.hasAttribute('minlength')) {
      const minLength = parseInt(input.getAttribute('minlength'));
      if (input.value.length < minLength) {
        isValid = false;
        errorMessage = `Mínimo ${minLength} caracteres`;
      }
    }

    if (input.hasAttribute('maxlength')) {
      const maxLength = parseInt(input.getAttribute('maxlength'));
      if (input.value.length > maxLength) {
        isValid = false;
        errorMessage = `Máximo ${maxLength} caracteres`;
      }
    }

    // Mostrar/ocultar error
    if (errorContainer) {
      if (isValid) {
        input.setAttribute('aria-invalid', 'false');
        input.classList.remove('input-error');
        errorContainer.textContent = '';
        errorContainer.style.display = 'none';
      } else {
        input.setAttribute('aria-invalid', 'true');
        input.classList.add('input-error');
        errorContainer.textContent = errorMessage;
        errorContainer.style.display = 'block';
      }
    }

    return isValid;
  }

  /**
   * Valida todo el formulario
   */
  validate() {
    const inputs = this.form.querySelectorAll('input, textarea, select');
    let isValid = true;

    inputs.forEach((input) => {
      if (!this.validateInput(input)) {
        isValid = false;
      }
    });

    return isValid;
  }

  /**
   * Enfoca el primer campo con error
   */
  focusFirstError() {
    const inputs = this.form.querySelectorAll('[aria-invalid="true"]');
    if (inputs.length > 0) {
      inputs[0].focus();
      inputs[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
      accessibilityManager.announce(`Error en ${inputs[0].getAttribute('aria-label') || inputs[0].name}`);
    }
  }

  /**
   * Obtiene los datos del formulario accesiblemente
   */
  getData() {
    const formData = new FormData(this.form);
    const data = {};

    formData.forEach((value, key) => {
      if (data[key]) {
        if (Array.isArray(data[key])) {
          data[key].push(value);
        } else {
          data[key] = [data[key], value];
        }
      } else {
        data[key] = value;
      }
    });

    return data;
  }
}

/**
 * Inicializa formularios en la página
 */
export function initializeAccessibleForms() {
  const forms = document.querySelectorAll('form:not([data-a11y-form-initialized])');
  forms.forEach((form) => {
    new FormAccessibility(form);
    form.setAttribute('data-a11y-form-initialized', 'true');
  });
}
