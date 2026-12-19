// Royalty-free synthesized Christmas Music Box & Festive Sound Effects via Web Audio API
// Requires zero external audio assets and never breaks offline or with CORS errors.

const NOTE_FREQ = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, F3: 174.61, G3: 196.0, A3: 220.0, C3: 130.81, Bb4: 466.16,
  Gb4: 369.99, Fs4: 369.99, Fs5: 739.99,
};

// Public domain classic carol melodies: [note, beats, bassNote]
const TRACKS = {
  silentNight: {
    bpm: 84,
    notes: [
      ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
      ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1, null], ['B4', 3, 'G3'],
      ['C5', 2, 'C3'], ['C5', 1, null], ['G4', 3, 'C3'],
      ['A4', 2, 'F3'], ['A4', 1, null], ['C5', 1.5, 'F3'], ['B4', 0.5, null], ['A4', 1, null],
      ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
      ['A4', 2, 'F3'], ['A4', 1, null], ['C5', 1.5, 'F3'], ['B4', 0.5, null], ['A4', 1, null],
      ['G4', 1.5, 'C3'], ['A4', 0.5, null], ['G4', 1, null], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1, null], ['F5', 1.5, 'G3'], ['D5', 0.5, null], ['B4', 1, null],
      ['C5', 3, 'C3'], ['E5', 3, 'C3'],
      ['C5', 1.5, 'G3'], ['G4', 0.5, null], ['E4', 1, null], ['G4', 1.5, 'G3'], ['F4', 0.5, null], ['D4', 1, null],
      ['C4', 4, 'C3'], [null, 2, null],
    ],
  },
  wishYou: {
    bpm: 132,
    notes: [
      ['G4', 1, 'C3'], ['C5', 1, 'C3'], ['C5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, null], ['B4', 0.5, null],
      ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['D5', 0.5, null], ['E5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, null],
      ['B4', 1, 'G3'], ['G4', 1, null], ['G4', 1, 'G3'], ['E5', 1, 'C3'], ['E5', 0.5, null], ['F5', 0.5, null], ['E5', 0.5, null], ['D5', 0.5, null],
      ['C5', 1, 'A3'], ['A4', 1, null], ['G4', 0.5, 'F3'], ['G4', 0.5, null], ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['B4', 1, null], ['C5', 2, 'C3'],
      ['G4', 1, 'C3'], ['C5', 1, 'C3'], ['C5', 1, null], ['C5', 1, null], ['B4', 2, 'G3'], ['B4', 1, null],
      ['C5', 1, 'A3'], ['B4', 1, null], ['A4', 1, 'F3'], ['G4', 2, 'G3'], [null, 1, null],
      ['D5', 1, 'G3'], ['E5', 1, 'C3'], ['D5', 1, null], ['C5', 1, 'F3'], ['G5', 1, 'G3'], ['G4', 1, null],
      ['G4', 0.5, 'F3'], ['G4', 0.5, null], ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['B4', 1, null], ['C5', 3, 'C3'],
    ],
  },
  jingleBells: {
    bpm: 138,
    notes: [
      ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'C3'], ['D5', 0.5, null], ['E5', 4, 'C3'],
      ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'F3'], ['F5', 0.5, null],
      ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, 'C3'], ['E5', 0.5, null], ['E5', 0.5, null],
      ['E5', 1, 'G3'], ['D5', 1, null], ['D5', 1, 'G3'], ['E5', 1, null], ['D5', 2, 'G3'], ['G5', 2, 'G3'],
      ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'C3'],
      ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'C3'], ['D5', 0.5, null], ['E5', 4, 'C3'],
      ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'F3'], ['F5', 0.5, null],
      ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, 'C3'], ['E5', 0.5, null], ['E5', 0.5, null],
      ['G5', 1, 'G3'], ['G5', 1, null], ['F5', 1, 'G3'], ['D5', 1, null], ['C5', 4, 'C3'],
    ],
  },
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.isPlaying = false;
    this.isMuted = false;
    this.volume = 0.45;
    this.trackId = 'silentNight';
    this.noteIndex = 0;
    this.timer = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.gain.value = 0.55;
      this.sfxGain.gain.value = 0.65;

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.updateMasterGain();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  updateMasterGain() {
    if (!this.masterGain || !this.ctx) return;
    const target = this.isMuted ? 0 : this.volume;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.04);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.volume > 0 && this.isMuted) {
      this.isMuted = false;
    }
    this.updateMasterGain();
  }

  setMuted(muted) {
    this.isMuted = muted;
    this.updateMasterGain();
  }

  setTrack(trackId) {
    if (!TRACKS[trackId]) return;
    this.trackId = trackId;
    this.noteIndex = 0;
    if (this.isPlaying) {
      clearTimeout(this.timer);
      this.scheduleNext();
    }
  }

  playMusicBoxNote(note, durationSec, isBass = false) {
    const ctx = this.ensureContext();
    if (!ctx || !note || !NOTE_FREQ[note]) return;

    const now = ctx.currentTime;
    const freq = NOTE_FREQ[note];

    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = isBass ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = isBass ? 0.04 : 0.14;

    const peak = isBass ? 0.14 : 0.22;
    const release = isBass ? Math.max(durationSec * 1.4, 1.4) : Math.max(durationSec * 1.2, 0.85);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + release);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(this.musicGain);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + release + 0.08);
    shimmer.stop(now + release + 0.08);
  }

  scheduleNext() {
    if (!this.isPlaying) return;
    const track = TRACKS[this.trackId] || TRACKS.silentNight;
    const step = track.notes[this.noteIndex % track.notes.length];
    const [melody, beats, bass] = step;
    const beatMs = (60 / track.bpm) * 1000;
    const durSec = (beats * beatMs) / 1000;

    if (melody) this.playMusicBoxNote(melody, durSec, false);
    if (bass) this.playMusicBoxNote(bass, durSec * 1.8, true);

    this.noteIndex = (this.noteIndex + 1) % track.notes.length;
    this.timer = setTimeout(() => this.scheduleNext(), beats * beatMs);
  }

  play() {
    this.ensureContext();
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.scheduleNext();
  }

  pause() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  // Festive Sound Effects
  playChime(freqs = [880, 1174.66, 1567.98], spacing = 0.055) {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * spacing);
      g.gain.setValueAtTime(0.0001, now + idx * spacing);
      g.gain.exponentialRampToValueAtTime(0.14, now + idx * spacing + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * spacing + 0.55);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now + idx * spacing);
      osc.stop(now + idx * spacing + 0.6);
    });
  }

  playSparkle() {
    this.playChime([1046.5, 1318.5, 1760], 0.04);
  }

  playStarPlaced() {
    this.playChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.07);
  }

  playGiftOpen() {
    this.playChime([587.33, 739.99, 880, 1174.66], 0.065);
  }

  playSendLetter() {
    this.playChime([659.25, 783.99, 987.77, 1318.5], 0.08);
  }

  playSleighBells() {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(2200 + Math.random() * 1400, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.065, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.25);
    }
  }

  toggleFireplace(enabled) {
    if (enabled) {
      const ctx = this.ensureContext();
      if (!ctx || this.fireplaceNode) return;
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        if (Math.random() > 0.9992) {
          data[i] += (Math.random() - 0.5) * 0.45;
        }
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 650;

      const gain = ctx.createGain();
      gain.gain.value = 0.22;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      source.start();
      this.fireplaceNode = source;
    } else if (this.fireplaceNode) {
      try {
        this.fireplaceNode.stop();
        this.fireplaceNode.disconnect();
      } catch {
        // Ignore already stopped
      }
      this.fireplaceNode = null;
    }
  }
}

export const soundEngine = new SoundEngine();
