/* ==========================================================================
   ADVANCED MUSIC ENGINE & AUDIO VISUALIZER
   Real multi-track generative Lo-Fi / Ambient synthesizer with live canvas visualizer
   ========================================================================== */

class MusicStudioEngine {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.masterGain = null;
    this.analyser = null;
    this.currentTrack = 'lofi'; // 'lofi', 'drone', 'synthwave'
    this.sequenceInterval = null;
    this.step = 0;
    this.visualizerCanvas = null;
    this.visualizerCtx = null;

    // Track scales & chord progressions
    this.tracks = {
      lofi: {
        name: 'Lo-Fi Cyber Beat',
        bpm: 78,
        bassNotes: [55.0, 49.0, 43.65, 49.0], // A1, G1, F1, G1
        chords: [
          [220.0, 261.63, 329.63, 392.0], // Am7
          [196.0, 246.94, 293.66, 349.23], // G7
          [174.61, 220.0, 261.63, 329.63], // Fmaj7
          [196.0, 246.94, 293.66, 392.0]   // G6
        ],
        melody: [440.0, 523.25, 659.25, 587.33, 493.88, 392.0]
      },
      drone: {
        name: 'Deep Obsidian Drone',
        bpm: 45,
        bassNotes: [43.65, 43.65, 38.89, 43.65],
        chords: [
          [130.81, 164.81, 196.0, 246.94], // Cmaj7 pad
          [116.54, 146.83, 174.61, 220.0]  // Bbmaj7 pad
        ],
        melody: [261.63, 329.63, 392.0, 493.88]
      },
      synthwave: {
        name: 'Silicon Arpeggio Wave',
        bpm: 110,
        bassNotes: [65.41, 65.41, 58.27, 49.0],
        chords: [
          [261.63, 329.63, 392.0, 523.25],
          [220.0, 261.63, 329.63, 440.0]
        ],
        melody: [523.25, 659.25, 783.99, 987.77]
      }
    };
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  play() {
    this.init();
    if (this.isPlaying) return;

    this.isPlaying = true;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(0.0001, now);
    this.masterGain.gain.linearRampToValueAtTime(0.18, now + 1.2); // Audible, warm volume

    this.startSequencer();
    this.startVisualizer();
  }

  pause() {
    if (!this.isPlaying || !this.ctx) return;

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.8);

    setTimeout(() => {
      if (this.sequenceInterval) clearInterval(this.sequenceInterval);
      this.isPlaying = false;
    }, 800);
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
      return false;
    } else {
      this.play();
      return true;
    }
  }

  setTrack(trackKey) {
    if (!this.tracks[trackKey]) return;
    this.currentTrack = trackKey;
    if (this.isPlaying) {
      this.startSequencer();
    }
  }

  setVolume(vol) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setValueAtTime(parseFloat(vol), now);
  }

  startSequencer() {
    if (this.sequenceInterval) clearInterval(this.sequenceInterval);

    const track = this.tracks[this.currentTrack];
    const intervalMs = (60 / track.bpm) * 500; // 8th note interval

    this.step = 0;
    this.sequenceInterval = setInterval(() => {
      if (!this.isPlaying || !this.ctx) return;
      this.triggerStep(track);
      this.step++;
    }, intervalMs);
  }

  triggerStep(track) {
    const now = this.ctx.currentTime;
    const chordIndex = Math.floor(this.step / 8) % track.chords.length;
    const currentChord = track.chords[chordIndex];

    // 1. Bass Note on every 4th step
    if (this.step % 4 === 0) {
      const bassNote = track.bassNotes[chordIndex % track.bassNotes.length];
      this.playBassNote(bassNote, now);
    }

    // 2. Chord Pad on start of each 8-step measure
    if (this.step % 8 === 0) {
      this.playChord(currentChord, now);
    }

    // 3. Arpeggiated Melody Note
    if (this.step % 2 === 0) {
      const melodyNote = track.melody[this.step % track.melody.length];
      this.playPluckNote(melodyNote, now);
    }
  }

  playBassNote(freq, time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, time);

    gain.gain.setValueAtTime(0.2, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.8);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.85);
  }

  playChord(notes, time) {
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime((idx - 1.5) * 4, time);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(650, time);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(0.07, time + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 2.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(time);
      osc.stop(time + 2.3);
    });
  }

  playPluckNote(freq, time) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.06, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.36);
  }

  startVisualizer() {
    this.visualizerCanvas = document.getElementById('music-visualizer-canvas');
    if (!this.visualizerCanvas) return;
    this.visualizerCtx = this.visualizerCanvas.getContext('2d');

    const draw = () => {
      if (!this.isPlaying) {
        if (this.visualizerCtx && this.visualizerCanvas) {
          this.visualizerCtx.clearRect(0, 0, this.visualizerCanvas.width, this.visualizerCanvas.height);
        }
        return;
      }

      requestAnimationFrame(draw);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      this.analyser.getByteFrequencyData(dataArray);

      const canvas = this.visualizerCanvas;
      const ctx = this.visualizerCtx;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / 16) - 2;
      let x = 0;

      for (let i = 0; i < 16; i++) {
        const val = dataArray[i * 2] || 0;
        const barHeight = (val / 255) * canvas.height;

        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, '#00f2fe');
        grad.addColorStop(1, '#7000ff');

        ctx.fillStyle = grad;
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

        x += barWidth + 2;
      }
    };

    draw();
  }
}

export const musicEngine = new MusicStudioEngine();

export function initMusicWidget() {
  const playBtn = document.getElementById('music-play-btn');
  const trackSelect = document.getElementById('music-track-select');
  const volumeSlider = document.getElementById('music-volume-slider');
  const statusLabel = document.getElementById('music-track-name');

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      const active = musicEngine.toggle();
      if (active) {
        playBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16"></rect>
            <rect x="14" y="4" width="4" height="16"></rect>
          </svg>
          <span>Pause Beat</span>
        `;
        playBtn.classList.add('playing');
        if (statusLabel) statusLabel.textContent = `▶ ${musicEngine.tracks[musicEngine.currentTrack].name}`;
      } else {
        playBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
          <span>Play Music</span>
        `;
        playBtn.classList.remove('playing');
        if (statusLabel) statusLabel.textContent = 'Audio: Paused';
      }
    });
  }

  if (trackSelect) {
    trackSelect.addEventListener('change', (e) => {
      musicEngine.setTrack(e.target.value);
      if (statusLabel && musicEngine.isPlaying) {
        statusLabel.textContent = `▶ ${musicEngine.tracks[e.target.value].name}`;
      }
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      musicEngine.setVolume(e.target.value);
    });
  }
}
