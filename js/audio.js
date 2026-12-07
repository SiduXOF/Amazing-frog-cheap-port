export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.volume = 0.75;
    this.sfxVolume = 0.85;
    this.noiseBuffer = null;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.masterGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.masterGain.gain.value = this.volume;
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 1.5);
    this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }

  setVolumes(master, sfx) {
    this.volume = master;
    this.sfxVolume = sfx;
    if (this.masterGain) this.masterGain.gain.setTargetAtTime(master, this.ctx.currentTime, 0.02);
    if (this.sfxGain) this.sfxGain.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.02);
  }

  playFart(isSuper = false) {
    this.init();
    if (!this.ctx) return;

    if (isSuper) {
      this._fartVariant(5);
      if (Math.random() < 0.14) this._playCough(0.38);
      return;
    }
    if (Math.random() < 0.06) {
      this._fartVariant(Math.floor(Math.random() * 5));
      this._playCough(0.24);
      return;
    }
    const variant = Math.floor(Math.random() * 8);
    if (variant === 7) {
      this._fartVariant(2);
      this._playCough(0.22);
    } else {
      this._fartVariant(variant);
    }
  }

  _fartVariant(variant) {
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    const noiseSrc = this.ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    const noiseFilter = this.ctx.createBiquadFilter();
    const noiseGain = this.ctx.createGain();

    let dur = 0.28;
    let fStart = 120;
    let fEnd = 55;
    let lfoRate = 26;
    let lfoAmt = 28;
    let type = 'sawtooth';
    let q = 3.5;

    switch (variant) {
      case 0:
        dur = 0.34; fStart = 135; fEnd = 58; lfoRate = 32; lfoAmt = 36;
        break;
      case 1:
        dur = 0.24; fStart = 390; fEnd = 210; lfoRate = 48; lfoAmt = 55; q = 6;
        break;
      case 2:
        dur = 0.42; fStart = 88; fEnd = 42; lfoRate = 20; lfoAmt = 22; type = 'square';
        break;
      case 3:
        dur = 0.48; fStart = 150; fEnd = 75; lfoRate = 18; lfoAmt = 70;
        break;
      case 4:
        dur = 0.32; fStart = 175; fEnd = 90; lfoRate = 40; lfoAmt = 65; q = 7;
        break;
      case 5:
        dur = 0.62; fStart = 115; fEnd = 36; lfoRate = 28; lfoAmt = 48; q = 2.5;
        break;
      case 6:
        dur = 0.13; fStart = 280; fEnd = 160; lfoRate = 38; lfoAmt = 25;
        break;
      default:
        dur = 0.28;
    }

    const jitter = 0.9 + Math.random() * 0.22;
    osc.type = type;
    osc.frequency.setValueAtTime(fStart * jitter, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, fEnd * jitter), t + dur);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(lfoRate * (0.85 + Math.random() * 0.3), t);
    lfoGain.gain.setValueAtTime(lfoAmt, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(variant === 1 ? 1400 : 620, t);
    filter.Q.setValueAtTime(q, t);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(variant === 5 ? 0.55 : 0.38, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(variant === 5 ? 420 : 650, t);
    noiseFilter.Q.setValueAtTime(1.8, t);
    noiseGain.gain.setValueAtTime(variant === 5 ? 0.28 : 0.12, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);

    osc.start(t);
    lfo.start(t);
    noiseSrc.start(t);
    osc.stop(t + dur + 0.02);
    lfo.stop(t + dur + 0.02);
    noiseSrc.stop(t + dur + 0.02);
  }

  _playCough(delay = 0.22) {
    const t = this.ctx.currentTime + delay;
    for (let i = 0; i < 2; i++) {
      const ct = t + i * 0.13;
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(880 - i * 140, ct);
      bp.Q.setValueAtTime(4.0, ct);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, ct);
      g.gain.linearRampToValueAtTime(0.32, ct + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, ct + 0.1);
      noise.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain);
      noise.start(ct);
      noise.stop(ct + 0.12);
    }
  }

  playCroak(pitch = 1.0) {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const ct = t + i * 0.11;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime((135 + i * 25) * pitch, ct);
      osc.frequency.exponentialRampToValueAtTime(85 * pitch, ct + 0.08);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520 * pitch, ct);
      filter.Q.setValueAtTime(4.5, ct);
      g.gain.setValueAtTime(0.001, ct);
      g.gain.linearRampToValueAtTime(0.18, ct + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, ct + 0.085);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.sfxGain);
      osc.start(ct);
      osc.stop(ct + 0.09);
    }
  }

  playBoing() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.18);
    osc.frequency.exponentialRampToValueAtTime(260, t + 0.35);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.38);
  }

  playImpact(strength = 0.5) {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const vol = Math.min(0.45, Math.max(0.06, strength * 0.35));
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + strength * 40, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.13);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playExplosion(big = true) {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const dur = big ? 0.75 : 0.45;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(24, t + dur * 0.7);
    g.gain.setValueAtTime(big ? 0.6 : 0.4, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur);

    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(140, t + dur);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(big ? 0.45 : 0.3, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + dur);
    n.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxGain);
    n.start(t);
    n.stop(t + dur);
  }

  playSplash() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, t);
    bp.frequency.exponentialRampToValueAtTime(380, t + 0.35);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
    n.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    n.start(t);
    n.stop(t + 0.38);
  }

  playChime(freq = 660) {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.setValueAtTime(freq * 1.25, t + 0.08);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.3);
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.05);
  }
}
