/* ==========================================================================
   MAIN APPLICATION SCRIPT
   Entry point orchestrating theme, interactions, feedback engine, and scroll spy
   ========================================================================== */

import { initTheme } from './theme.js';
import { initInteractions } from './interactions.js';
import { initFeedbackEngine } from './feedback-engine.js';
import { initSoundscape, soundEngine } from './soundscape.js';
import { initCanvasBackground } from './canvas-bg.js';
import { initVsCodeIde } from './vscode-ide.js';
import { initMusicWidget } from './music-engine.js';
import { initGlideScroll } from './glide-scroll.js';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Core Subsystems & Hard Upgrades
  initTheme();
  initCanvasBackground();
  initVsCodeIde();
  initMusicWidget();
  initGlideScroll();
  initInteractions();
  initFeedbackEngine();
  initSoundscape();


  // 1. Reading Progress Bar
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar) {
    window.addEventListener('scroll', () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        const scrollPercent = (totalScroll / windowHeight) * 100;
        progressBar.style.width = `${scrollPercent}%`;
      }
    }, { passive: true });
  }

  // 2. Active Section Spy for Navigation Dock & Harmonic Soundscape Transition
  const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
  const sections = document.querySelectorAll('section[id]');

  if (sections.length && navLinks.length) {
    const observerOptions = {
      root: null,
      rootMargin: '-30% 0px -50% 0px',
      threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const activeId = entry.target.getAttribute('id');
          
          // Modulate background soundscape to match current section's musical scale
          soundEngine.setSection(activeId);

          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${activeId}`) {
              link.classList.add('active');
            } else {
              link.classList.remove('active');
            }
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => sectionObserver.observe(section));
  }


  // 3. Smooth Fade-in Reveal Observer
  const fadeElements = document.querySelectorAll('.fade-in-entry');
  if (fadeElements.length) {
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => fadeObserver.observe(el));
  }
});
