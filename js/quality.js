export const QUALITY_PRESETS = {
  low: {
    name: 'Low',
    renderScale: 0.65,
    shadows: false,
    shadowMapSize: 512,
    drawDistance: 95,
    maxParticles: 45,
    physicsSubsteps: 1,
    propActiveRadius: 36,
    pixelRatioCap: 1.0,
  },
  medium: {
    name: 'Medium',
    renderScale: 0.85,
    shadows: true,
    shadowMapSize: 512,
    drawDistance: 155,
    maxParticles: 90,
    physicsSubsteps: 1,
    propActiveRadius: 58,
    pixelRatioCap: 1.5,
  },
  high: {
    name: 'High',
    renderScale: 1.0,
    shadows: true,
    shadowMapSize: 1024,
    drawDistance: 230,
    maxParticles: 150,
    physicsSubsteps: 2,
    propActiveRadius: 85,
    pixelRatioCap: 2.0,
  },
};

export class QualityManager {
  constructor(renderer, onAutoDowngrade) {
    this.renderer = renderer;
    this.onAutoDowngrade = onAutoDowngrade;
    this.mode = 'auto';
    this.activeTier = this.detectInitialTier();
    this.frameTimes = [];
    this.lowFpsDuration = 0;
    this.cooldown = 6.0;
  }

  detectInitialTier() {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const mem = navigator.deviceMemory || (isMobile ? 4 : 8);
    if (isMobile && mem <= 3) return 'low';
    if (isMobile) return 'medium';
    return 'high';
  }

  get preset() {
    return QUALITY_PRESETS[this.activeTier];
  }

  setMode(mode) {
    this.mode = mode;
    if (mode !== 'auto' && QUALITY_PRESETS[mode]) {
      this.activeTier = mode;
    } else if (mode === 'auto') {
      this.activeTier = this.detectInitialTier();
    }
    this.applyToRenderer();
  }

  applyToRenderer() {
    const p = this.preset;
    const dpr = Math.min(window.devicePixelRatio || 1, p.pixelRatioCap) * p.renderScale;
    this.renderer.setPixelRatio(Math.max(0.5, dpr));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = p.shadows;
  }

  update(dt) {
    if (this.mode !== 'auto') return;
    if (this.cooldown > 0) {
      this.cooldown -= dt;
      return;
    }
    const clamped = Math.min(dt, 0.25);
    this.frameTimes.push(clamped);
    if (this.frameTimes.length > 45) this.frameTimes.shift();

    if (this.frameTimes.length >= 30) {
      const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      const fps = 1 / Math.max(avg, 0.001);
      if (fps < 33) {
        this.lowFpsDuration += dt;
        if (this.lowFpsDuration > 2.5) {
          this.lowFpsDuration = 0;
          this.frameTimes.length = 0;
          this.cooldown = 8.0;
          if (this.activeTier === 'high') {
            this.activeTier = 'medium';
            this.applyToRenderer();
            if (this.onAutoDowngrade) this.onAutoDowngrade('medium');
          } else if (this.activeTier === 'medium') {
            this.activeTier = 'low';
            this.applyToRenderer();
            if (this.onAutoDowngrade) this.onAutoDowngrade('low');
          }
        }
      } else {
        this.lowFpsDuration = Math.max(0, this.lowFpsDuration - dt * 0.5);
      }
    }
  }
}
