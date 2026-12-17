/* ==========================================================================
   AMBIENT AUDIO CONTROLLER
   Attempts autoplay ON by default with smooth fade in/out. When browsers block
   unmuted autoplay (Autoplay Policy), unlocks smoothly on the visitor's first
   click/tap/keypress. Cleanly hides if the audio file is absent on deploy.
   ========================================================================== */

const TARGET_VOLUME = 0.28;
const FADE_IN_MS = 900;
const FADE_OUT_MS = 480;

export function initAudio() {
  const audio = document.getElementById('ambient-audio');
  const toggleBtn = document.getElementById('audio-toggle');
  if (!audio || !toggleBtn) return;

  let fadeFrame = null;
  let wantPlaying = true;
  let audioUnavailable = false;
  let unlockBound = false;

  function cancelFade() {
    if (fadeFrame !== null) {
      cancelAnimationFrame(fadeFrame);
      fadeFrame = null;
    }
  }

  function fadeTo(target, duration, onComplete) {
    cancelFade();
    const startVol = audio.volume;
    const startTime = performance.now();

    function step(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));

      if (t < 1) {
        fadeFrame = requestAnimationFrame(step);
      } else {
        fadeFrame = null;
        if (onComplete) onComplete();
      }
    }

    fadeFrame = requestAnimationFrame(step);
  }

  function setUI(playing) {
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    const label = playing ? 'Pause ambient audio' : 'Play ambient audio';
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
  }

  function unbindUnlock() {
    if (!unlockBound) return;
    unlockBound = false;
    document.removeEventListener('pointerdown', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  function onFirstGesture(e) {
    // Let the audio button's own click handler handle direct toggles
    if (e.target && e.target.closest && e.target.closest('#audio-toggle')) {
      unbindUnlock();
      return;
    }
    unbindUnlock();
    if (!wantPlaying || audioUnavailable) return;
    attemptPlay(false);
  }

  function bindUnlock() {
    if (unlockBound || audioUnavailable) return;
    unlockBound = true;
    document.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
  }

  function attemptPlay(allowRetryOnGesture) {
    if (audioUnavailable) return;
    audio.play().then(() => {
      if (!wantPlaying) {
        audio.pause();
        return;
      }
      unbindUnlock();
      setUI(true);
      fadeTo(TARGET_VOLUME, FADE_IN_MS);
    }).catch(() => {
      setUI(false);
      if (allowRetryOnGesture && wantPlaying && !audioUnavailable) {
        bindUnlock();
      } else {
        wantPlaying = false;
      }
    });
  }

  // Hide gracefully if file is missing (e.g., gitignored on public deploy)
  audio.addEventListener('error', () => {
    audioUnavailable = true;
    wantPlaying = false;
    unbindUnlock();
    cancelFade();
    setUI(false);
    toggleBtn.hidden = true;
  });

  audio.volume = 0;

  // Attempt autoplay immediately on visit
  attemptPlay(true);

  toggleBtn.addEventListener('click', () => {
    unbindUnlock();
    const isCurrentlyActive = toggleBtn.classList.contains('is-playing');
    wantPlaying = !isCurrentlyActive;

    if (wantPlaying) {
      attemptPlay(false);
    } else {
      setUI(false);
      fadeTo(0, FADE_OUT_MS, () => {
        if (!wantPlaying) audio.pause();
      });
    }
  });
}
