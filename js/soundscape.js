/* ==========================================================================
   AMBIENT GENERATIVE SOUNDSCAPE MODULE
   Procedural Web Audio API soundscape reacting to scroll sections & UI state
   ========================================================================== */

class AmbientSoundEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.masterGain = null;
    this.filter = null;
    this.voices = [];
    this.currentSection = 'hero';
    this.pulseInterval = null;

    // Harmonic chords mapped to portfolio sections
    this.sectionHarmonics = {
      hero: {
        notes: [73.42, 110.00, 146.83, 220.00, 277.18], // D Major 9th (Warm, expansive)
        cutoff: 550,
        type: 'sine',
        label: 'Hero: Atmospheric Pad'
      },
      trajectory: {
        notes: [65.41, 130.81, 196.00, 246.94, 293.66], // C Major 7/9 (Contemplative, mathematical)
        cutoff: 750,
        type: 'triangle',
        label: 'Trajectory: Harmonic Rigor'
      },
      work: {
        notes: [61.74, 92.50, 146.83, 185.00, 220.00], // B Minor 7th (Deep, focused, systems-oriented)
        cutoff: 680,
        type: 'sine',
        label: 'Work: Systems Focus'
      },
      arsenal: {
        notes: [82.41, 123.47, 164.81, 207.65, 311.13], // E Major 7th (Crystalline, bright)
        cutoff: 900,
        type: 'triangle',
        label: 'Arsenal: High Clarity'
      },
      feedback: {
        notes: [110.00, 164.81, 220.00, 277.18, 329.63], // A Major 7th (Warm resolution, human touch)
        cutoff: 800,
        type: 'sine',
        label: 'Feedback: Human Resonance'
      }
    };
  }

  initAudioContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master output gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      // Master warm lowpass filter to ensure buttery, non-harsh tone
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.setValueAtTime(600, this.ctx.currentTime);
      this.filter.Q.setValueAtTime(1.8, this.ctx.currentTime);

      // Connect filter -> master -> output
      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  start() {
    this.initAudioContext();
    if (this.isPlaying) return;

    this.isPlaying = true;
    const now = this.ctx.currentTime;

    // Smooth fade in master volume to 0.12 (soft, polite background level)
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.12, now + 2.5);

    this.createVoices(this.currentSection);
  }

  stop() {
    if (!this.isPlaying || !this.ctx) return;

    const now = this.ctx.currentTime;
    // Smooth 1.8s fade out to avoid clicks
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 1.8);

    setTimeout(() => {
      this.destroyVoices();
      this.isPlaying = false;
    }, 1800);
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  createVoices(sectionKey) {
    this.destroyVoices();
    if (!this.ctx) return;

    const config = this.sectionHarmonics[sectionKey] || this.sectionHarmonics.hero;
    const now = this.ctx.currentTime;

    // Smooth filter cutoff transition
    this.filter.frequency.cancelScheduledValues(now);
    this.filter.frequency.setValueAtTime(this.filter.frequency.value, now);
    this.filter.frequency.exponentialRampToValueAtTime(config.cutoff, now + 2.0);

    // Spawn 5 gentle polyphonic voice layers
    config.notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = config.type;
      osc.frequency.setValueAtTime(freq, now);

      // Slight natural chorus detune for an organic, lush analog synth feel
      const detune = (index - 2) * 2.5;
      osc.detune.setValueAtTime(detune, now);

      // Low individual voice amplitude to prevent distortion
      const voiceVol = 0.08 / (index * 0.4 + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(voiceVol, now + 1.8);

      // Gentle low frequency oscillator (LFO) for breathing effect
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.15 + index * 0.05, now);
      lfoGain.gain.setValueAtTime(1.5, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();

      osc.connect(gain);
      gain.connect(this.filter);
      osc.start();

      this.voices.push({ osc, gain, lfo });
    });
  }

  destroyVoices() {
    this.voices.forEach(voice => {
      try {
        voice.osc.stop();
        voice.osc.disconnect();
        voice.lfo.stop();
        voice.lfo.disconnect();
        voice.gain.disconnect();
      } catch (e) {
        // Voice already terminated
      }
    });
    this.voices = [];
  }

  // Crossfade into a new section's harmonic scale
  setSection(sectionKey) {
    if (this.currentSection === sectionKey) return;
    this.currentSection = sectionKey;

    if (this.isPlaying && this.ctx) {
      this.createVoices(sectionKey);
    }
  }

  // Tactile soft chime for interactions (e.g. clicking ratings or buttons)
  playTactileChime(pitchMultiplier = 1) {
    if (!this.isPlaying || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440 * pitchMultiplier, now);
      osc.frequency.exponentialRampToValueAtTime(880 * pitchMultiplier, now + 0.15);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.36);
    } catch (e) {
      // Audio context inactive
    }
  }
}

export const soundEngine = new AmbientSoundEngine();

export function initSoundscape() {
  const toggleBtn = document.getElementById('sound-toggle-btn');
  const soundLabel = document.getElementById('sound-label');
  const soundBars = document.querySelectorAll('.sound-bar');

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const active = soundEngine.toggle();
    if (active) {
      toggleBtn.classList.add('playing');
      if (soundLabel) soundLabel.textContent = 'Audio: Ambient ON';
      toggleBtn.setAttribute('title', 'Mute Ambient Soundscape');
    } else {
      toggleBtn.classList.remove('playing');
      if (soundLabel) soundLabel.textContent = 'Audio: Muted';
      toggleBtn.setAttribute('title', 'Play Ambient Soundscape');
    }
  });

  // Attach tactile audio to stepped rating buttons & tags if sound is active
  const interactiveTriggers = document.querySelectorAll('.step-btn, .impression-tag, .role-pill');
  interactiveTriggers.forEach((el, idx) => {
    el.addEventListener('click', () => {
      const pitch = 0.8 + (idx % 8) * 0.15;
      soundEngine.playTactileChime(pitch);
    });
  });
}
