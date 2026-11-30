// utils/soundEffects.js - Sound manager using Web Audio API (no external library needed)

class SoundManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }

  _getContext() {
    if (!this.audioContext) {
      try {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    return this.audioContext;
  }

  _beep(frequency = 440, duration = 0.1, type = "sine", volume = 0.3) {
    if (!this.enabled) return;
    const ctx = this._getContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  }

  /** Filtered white-noise burst (pouring, gas whoosh). */
  _noise(duration = 1, { freq = 900, q = 0.8, volume = 0.12, type = "bandpass" } = {}) {
    if (!this.enabled) return;
    const ctx = this._getContext();
    if (!ctx) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(volume, ctx.currentTime + duration * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    source.stop(ctx.currentTime + duration);
  }

  playLiquidPour() {
    this._noise(1.6, { freq: 1400, q: 1.2, volume: 0.08 });
  }

  playBubble() {
    [0, 90, 200, 330].forEach((d, i) =>
      setTimeout(() => this._beep(300 + i * 140, 0.06, "sine", 0.12), d)
    );
  }

  playIgnite() {
    this._noise(0.9, { freq: 400, q: 0.5, volume: 0.18, type: "lowpass" });
  }

  playClick() {
    this._beep(800, 0.05, "square", 0.2);
  }

  playSuccess() {
    this._beep(523, 0.1, "sine", 0.3);
    setTimeout(() => this._beep(659, 0.1, "sine", 0.3), 120);
    setTimeout(() => this._beep(784, 0.2, "sine", 0.3), 240);
  }

  playError() {
    this._beep(200, 0.3, "sawtooth", 0.2);
  }

  play(soundName) {
    switch (soundName) {
      case "success":
        this.playSuccess();
        break;
      case "error":
        this.playError();
        break;
      case "click":
        this.playClick();
        break;
      default:
        this.playClick();
    }
  }

  setEnabled(val) {
    this.enabled = val;
  }
}

const soundManager = new SoundManager();
export default soundManager;
