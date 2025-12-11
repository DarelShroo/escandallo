/**
 * Script del Header.
 * Maneja la navegación móvil y el logout.
 */
{
  console.log('Header script loaded');
  const toggleBtn = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.navHeader');

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobile-menu');

  // Hide mobile menu button if not authenticated
  const isAuthenticated = !!localStorage.getItem('authToken');
  if (mobileMenuBtn) {
    if (!isAuthenticated) {
      mobileMenuBtn.style.display = 'none';
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !expanded);
      mobileMenu.classList.toggle('hidden');
    });

    // Handle mobile menu links
    const mobileLinks = mobileMenu.querySelectorAll('a[data-target]');
    mobileLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-target');

        // Close menu
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');

        if (window.App) {
          window.App.loadRoute(target, { targetId: 'contentArea', position: 'replace' });
        }
      });
    });

    // Handle mobile logout
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
    if (mobileLogoutBtn) {
      mobileLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('authToken');
        window.isAuthenticated = false;
        if (window.App) {
          window.App.loadRoute('login', { targetId: 'main', position: 'replace' });
        }
      });
    }
  }

}
