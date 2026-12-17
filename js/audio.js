/* ==========================================================================
   AMBIENT AUDIO CONTROLLER
   Attempts autoplay ON by default with smooth fade in/out. When browsers block
   unmuted autoplay (Autoplay Policy), retries on valid user activations
   (click, touchend, keydown) until unlocked or explicitly paused. Hides the
   toggle cleanly if the audio file is absent (e.g., gitignored on deploy).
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
    document.removeEventListener('click', onFirstGesture, true);
    document.removeEventListener('touchend', onFirstGesture, true);
    document.removeEventListener('keydown', onFirstGesture, true);
  }

  function markUnavailable() {
    audioUnavailable = true;
    wantPlaying = false;
    unbindUnlock();
    cancelFade();
    setUI(false);
    toggleBtn.hidden = true;
  }

  function hasMediaFailure() {
    return Boolean(audio.error) || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
  }

  function onFirstGesture(e) {
    // Let the audio button's own click handler handle direct toggles
    if (e.target && e.target.closest && e.target.closest('#audio-toggle')) {
      unbindUnlock();
      return;
    }
    if (!wantPlaying || audioUnavailable) {
      unbindUnlock();
      return;
    }
    attemptPlay(true);
  }

  function bindUnlock() {
    if (unlockBound || audioUnavailable) return;
    unlockBound = true;
    document.addEventListener('click', onFirstGesture, true);
    document.addEventListener('touchend', onFirstGesture, true);
    document.addEventListener('keydown', onFirstGesture, true);
  }

  function attemptPlay(keepUnlockOnBlock) {
    if (audioUnavailable) return;
    if (hasMediaFailure()) {
      markUnavailable();
      return;
    }

    const playPromise = audio.play();
    if (!playPromise || typeof playPromise.then !== 'function') return;

    playPromise.then(() => {
      if (!wantPlaying) {
        audio.pause();
        return;
      }
      unbindUnlock();
      setUI(true);
      fadeTo(TARGET_VOLUME, FADE_IN_MS);
    }).catch((err) => {
      setUI(false);

      if (hasMediaFailure() || (err && err.name === 'NotSupportedError')) {
        markUnavailable();
        return;
      }

      if (keepUnlockOnBlock && wantPlaying && !audioUnavailable) {
        bindUnlock();
      } else {
        wantPlaying = false;
      }
    });
  }

  // Catch error events that fire after listeners attach
  audio.addEventListener('error', markUnavailable);

  // Also check immediately in case 404 completed before DOMContentLoaded
  if (hasMediaFailure()) {
    markUnavailable();
    return;
  }

  audio.volume = 0;

  // Attempt autoplay immediately on visit
  attemptPlay(true);

  toggleBtn.addEventListener('click', () => {
    unbindUnlock();
    const isCurrentlyActive = toggleBtn.classList.contains('is-playing');
    wantPlaying = !isCurrentlyActive;

    if (wantPlaying) {
      attemptPlay(true);
    } else {
      setUI(false);
      fadeTo(0, FADE_OUT_MS, () => {
        if (!wantPlaying) audio.pause();
      });
    }
  });
}
