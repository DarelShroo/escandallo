import { accessibilityManager } from '../scripts/accessibility.js';

/**
 * Script del Header con accesibilidad mejorada.
 * Maneja la navegación móvil, logout y accesibilidad por teclado.
 */
{
  console.log('Header script loaded');
  
  const toggleBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.navHeader');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobile-menu');

  // Ocultar botón móvil si no autenticado
  const isAuthenticated = !!localStorage.getItem('authToken');
  if (mobileMenuBtn) {
    if (!isAuthenticated) {
      mobileMenuBtn.style.display = 'none';
    }
  }

  // Configurar accesibilidad del botón de menú
  if (mobileMenuBtn) {
    mobileMenuBtn.setAttribute('aria-label', 'Abrir menú de navegación');
    mobileMenuBtn.setAttribute('aria-controls', 'mobile-menu');
    
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !expanded);
      mobileMenu.classList.toggle('hidden');
      
      // Anunciar cambio
      accessibilityManager.announce(
        expanded ? 'Menú cerrado' : 'Menú abierto'
      );

      // Si se abre, activar focus trap
      if (!expanded) {
        setTimeout(() => {
          accessibilityManager.activateFocusTrap(mobileMenu);
        }, 100);
      } else {
        accessibilityManager.deactivateFocusTrap(mobileMenu);
      }
    });
  }

  // Configurar accesibilidad del menú móvil
  if (mobileMenu) {
    mobileMenu.setAttribute('role', 'navigation');
    mobileMenu.setAttribute('aria-label', 'Menú móvil');
    mobileMenu.setAttribute('id', 'mobile-menu');

    // Configurar enlaces del menú
    const mobileLinks = mobileMenu.querySelectorAll('a[data-target]');
    mobileLinks.forEach((link, index) => {
      link.setAttribute('role', 'menuitem');
      link.setAttribute('tabindex', '0');

      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target');

        // Cerrar menú
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');

        if (window.App) {
          window.App.loadRoute(target, { targetId: 'contentArea', position: 'replace' });
          accessibilityManager.announce(`Navegando a ${link.textContent.trim()}`);
        }

        // Desactivar focus trap
        accessibilityManager.deactivateFocusTrap(mobileMenu);
      });

      // Navegación por teclas
      link.addEventListener('keydown', (e) => {
        const items = Array.from(mobileLinks);
        const currentIndex = items.indexOf(link);

        switch (e.key) {
          case 'ArrowDown':
            e.preventDefault();
            if (currentIndex + 1 < items.length) {
              items[currentIndex + 1].focus();
            }
            break;

          case 'ArrowUp':
            e.preventDefault();
            if (currentIndex - 1 >= 0) {
              items[currentIndex - 1].focus();
            }
            break;

          case 'Home':
            e.preventDefault();
            items[0].focus();
            break;

          case 'End':
            e.preventDefault();
            items[items.length - 1].focus();
            break;

          case 'Escape':
            e.preventDefault();
            mobileMenu.classList.add('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            mobileMenuBtn.focus();
            accessibilityManager.deactivateFocusTrap(mobileMenu);
            break;

          case 'Enter':
          case ' ':
            e.preventDefault();
            link.click();
            break;
        }
      });
    });

    // Manejar logout del menú móvil
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
    if (mobileLogoutBtn) {
      mobileLogoutBtn.setAttribute('role', 'menuitem');
      mobileLogoutBtn.setAttribute('tabindex', '0');
      mobileLogoutBtn.setAttribute('aria-label', 'Cerrar sesión');

      mobileLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        handleLogout();
      });

      mobileLogoutBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleLogout();
        }
      });
    }
  }

  // Configurar navegación de escritorio
  if (nav) {
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', 'Navegación principal');

    const navLinks = nav.querySelectorAll('a');
    navLinks.forEach((link) => {
      link.setAttribute('role', 'menuitem');

      link.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          link.click();
        }
      });
    });
  }

  // Función para manejar logout
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    window.isAuthenticated = false;
    if (window.App) {
      window.App.loadRoute('login', { targetId: 'main', position: 'replace' });
      accessibilityManager.announce('Sesión cerrada, redirigiendo a login');
    }
  };

  // Buscar y configurar enlaces de logout en navegación de escritorio
  document.querySelectorAll('[data-action="logout"]').forEach((btn) => {
    btn.setAttribute('aria-label', 'Cerrar sesión');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      handleLogout();
    });
  });
}

