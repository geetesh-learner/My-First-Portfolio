/* ==========================================================================
   THEME SWITCHER MODULE
   Radial ripple eclipse transition using View Transitions API + localStorage
   ========================================================================== */

export function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  const root = document.documentElement;
  
  // Stored theme or system preference
  const savedTheme = localStorage.getItem('geetesh_portfolio_theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'dark'); // Default to dark obsidian

  applyTheme(initialTheme, false);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', (e) => {
    const currentTheme = root.getAttribute('data-theme') || 'dark';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

    // Support View Transitions API with circular ripple if available
    if (document.startViewTransition) {
      const x = e.clientX;
      const y = e.clientY;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.style.setProperty('--ripple-x', `${x}px`);
      root.style.setProperty('--ripple-y', `${y}px`);

      const transition = document.startViewTransition(() => {
        applyTheme(nextTheme, true);
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 500,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      });
    } else {
      // Fallback smooth CSS transition
      applyTheme(nextTheme, true);
    }
  });

  function applyTheme(theme, save = false) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
      updateIcon('light');
    } else {
      root.removeAttribute('data-theme');
      updateIcon('dark');
    }
    if (save) {
      localStorage.setItem('geetesh_portfolio_theme', theme);
    }
  }

  function updateIcon(theme) {
    if (!toggleBtn) return;
    if (theme === 'light') {
      // Show Moon icon (to switch back to dark)
      toggleBtn.innerHTML = `
        <svg class="theme-toggle-icon" viewBox="0 0 24 24">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
      `;
      toggleBtn.setAttribute('title', 'Switch to Dark Mode');
      toggleBtn.setAttribute('aria-label', 'Switch to Dark Mode');
    } else {
      // Show Sun icon (to switch to light)
      toggleBtn.innerHTML = `
        <svg class="theme-toggle-icon" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="5"></circle>
          <line x1="12" y1="1" x2="12" y2="3"></line>
          <line x1="12" y1="21" x2="12" y2="23"></line>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
          <line x1="1" y1="12" x2="3" y2="12"></line>
          <line x1="21" y1="12" x2="23" y2="12"></line>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
      `;
      toggleBtn.setAttribute('title', 'Switch to Light Mode');
      toggleBtn.setAttribute('aria-label', 'Switch to Light Mode');
    }
  }
}
