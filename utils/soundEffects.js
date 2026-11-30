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
