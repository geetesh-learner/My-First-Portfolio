/* ==========================================================================
   GLIDE SCROLL & SECTION DAMPING MODULE
   Silky momentum scrolling with automatic deceleration over interactive sections
   ========================================================================== */

export function initGlideScroll() {
  let isScrolling = false;
  let targetScrollY = window.scrollY;
  let currentScrollY = window.scrollY;
  const slowSections = document.querySelectorAll('.scroll-slow-zone');

  // Check if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // Smooth scroll lerp update
  function checkSlowZones() {
    let dampingMultiplier = 1.0;
    const viewCenter = window.scrollY + window.innerHeight / 2;

    slowSections.forEach(section => {
      const rect = section.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = top + rect.height;

      // If user is inside the slow-down zone
      if (viewCenter >= top && viewCenter <= bottom) {
        dampingMultiplier = 0.55; // Decelerate scroll velocity by 45% for glide inspection
      }
    });

    return dampingMultiplier;
  }

  // Wheel listener to compute damped velocity
  window.addEventListener('wheel', (e) => {
    // Check if mouse is hovering an explicitly scrollable child element (like code blocks)
    if (e.target.closest('#ide-code-content, #ide-terminal-output')) {
      return; // Allow native internal scroll without hijacking
    }

    const dampFactor = checkSlowZones();
    targetScrollY += e.deltaY * dampFactor;
    
    // Clamp target within document bounds
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetScrollY = Math.max(0, Math.min(targetScrollY, maxScroll));

    if (!isScrolling) {
      isScrolling = true;
      requestAnimationFrame(updateScroll);
    }
  }, { passive: true });

  function updateScroll() {
    const diff = targetScrollY - currentScrollY;
    currentScrollY += diff * 0.12; // Smooth cubic easing interpolation

    window.scrollTo(0, currentScrollY);

    if (Math.abs(diff) > 0.5) {
      requestAnimationFrame(updateScroll);
    } else {
      isScrolling = false;
      currentScrollY = targetScrollY;
    }
  }

  // Keep target in sync with window scroll events
  window.addEventListener('scroll', () => {
    if (!isScrolling) {
      currentScrollY = window.scrollY;
      targetScrollY = window.scrollY;
    }
  }, { passive: true });
}
