/* ==========================================================================
   MAIN ENTRY POINT
   Pure native inertia scrolling + GPU-only progress bar, subtle parallax,
   scroll spy, reveals, theme ripple, audio toggle, project flow & evaluation.
   ========================================================================== */

import { initTheme } from './theme.js';
import { initAudio } from './audio.js';
import { initProjectFlow } from './project.js';
import { initEvaluation } from './evaluation.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initAudio();
  initProjectFlow();
  initEvaluation();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll progress hairline (scaleX) & gentle background parallax (translate3d)
  const progressBar = document.getElementById('progress-bar');
  const parallaxEl = document.getElementById('bg-parallax');
  let ticking = false;

  function updateScrollEffects() {
    ticking = false;
    const scrollY = window.scrollY;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (parallaxEl && !reduceMotion) {
      // Gentle ±26px travel over entire page — zero jitter, 1 GPU layer
      const shift = (ratio - 0.5) * -52;
      parallaxEl.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScrollEffects();

  // 2. Active section nav highlight
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('[data-section]');

  if (sections.length && navLinks.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.dataset.section === id);
          });
        });
      },
      { rootMargin: '-32% 0px -56% 0px', threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  // 3. Scroll reveals (transform + opacity only)
  const reveals = document.querySelectorAll('.reveal:not(.is-visible)');
  if (reveals.length) {
    if (reduceMotion) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      reveals.forEach((el) => revealObserver.observe(el));
    }
  }

  // 4. Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }
});
