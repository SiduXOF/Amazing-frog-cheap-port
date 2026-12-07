import { COLLECTABLES, COSTUMES, DEFAULT_BUTTON_LAYOUT, FAPPS } from './config.js';

export class FPhone {
  constructor({ saveManager, qualityManager, audio, input, cameraCtrl, ui }) {
    this.saveManager = saveManager;
    this.quality = qualityManager;
    this.audio = audio;
    this.input = input;
    this.cameraCtrl = cameraCtrl;
    this.ui = ui;

    this.overlay = document.getElementById('fphone-overlay');
    this.body = document.getElementById('fphone-body');
    this.title = document.getElementById('fphone-title');
    this.backBtn = document.getElementById('fphone-back');
    this.clockEl = document.getElementById('fphone-clock');

    this.isOpen = false;
    this.activeApp = null;
    this.worldManager = null;
    this.frog = null;

    document.getElementById('fphone-close').addEventListener('click', () => this.close());
    document.getElementById('fphone-home-btn').addEventListener('click', () => this.openHome());
    this.backBtn.addEventListener('click', () => this.openHome());
  }

  bindWorld(worldManager, frog) {
    this.worldManager = worldManager;
    this.frog = frog;
  }

  setClock(text) {
    if (this.clockEl) this.clockEl.textContent = text;
  }

  open() {
    this.isOpen = true;
    this.overlay.classList.remove('hidden');
    this.audio.playClick();
    this.openHome();
  }

  close() {
    this.isOpen = false;
    this.overlay.classList.add('hidden');
    this.audio.playClick();
  }

  toggle() {
    if (this.isOpen) this.close();
    else this.open();
  }

  openHome() {
    this.activeApp = null;
    this.title.textContent = 'fApps';
    this.backBtn.classList.add('hidden');
    const unlocks = this.saveManager.data.unlocks;

    const grid = document.createElement('div');
    grid.className = 'fphone-home-grid';

    for (const app of FAPPS) {
      const btn = document.createElement('button');
      const isSpecialUnlocked =
        (app.id === 'guns' && unlocks.gunButton) ||
        (app.id === 'fsport' && unlocks.fSport);
      btn.className = `fapp-tile ${!app.implemented && !isSpecialUnlocked ? 'locked' : ''}`;
      btn.innerHTML = `<span class="fapp-icon">${app.icon}</span><span class="fapp-name">${app.name}</span>`;
      btn.addEventListener('click', () => {
        this.audio.playClick();
        if (app.implemented) {
          this.openApp(app);
        } else if (isSpecialUnlocked) {
          this.ui.notify(`✅ ${app.name} chip unlocked! Full mini-features launch in Prompt 2.`);
        } else {
          this.ui.notify(`🔒 ${app.name}: ${app.prompt}`);
        }
      });
      grid.appendChild(btn);
    }

    this.body.innerHTML = '';
    this.body.appendChild(grid);
  }

  openApp(app) {
    this.activeApp = app.id;
    this.title.textContent = `${app.icon} ${app.name}`;
    this.backBtn.classList.remove('hidden');
    this.body.innerHTML = '';

    if (app.id === 'controls') this._renderControls();
    else if (app.id === 'stuck') this._renderStuck();
    else if (app.id === 'settings') this._renderSettings();
    else if (app.id === 'collectables') this._renderCollectables();
    else if (app.id === 'hideout') this._renderHideout();
  }

  _renderControls() {
    const ctrl = this.saveManager.data.controls;
    const camMode = this.saveManager.data.settings.cameraMode;
    this.body.innerHTML = `
      <div class="fapp-section">
        <div class="fapp-card">
          <strong>Camera Mode</strong>
          <div class="setting-row" style="margin-top:8px">
            <span>Mode</span>
            <select id="fp-cam-mode">
              <option value="easy" ${camMode === 'easy' ? 'selected' : ''}>Easy Cam</option>
              <option value="handheld" ${camMode === 'handheld' ? 'selected' : ''}>Handheld</option>
              <option value="vehicle" ${camMode === 'vehicle' ? 'selected' : ''}>Vehicle</option>
            </select>
          </div>
        </div>
        <div class="fapp-card">
          <strong>Touch HUD Buttons</strong>
          <div class="setting-row" style="margin-top:8px">
            <span>Button Size</span>
            <input id="fp-btn-scale" type="range" min="0.7" max="1.35" step="0.05" value="${ctrl.buttonScale}" />
          </div>
          <button id="fp-edit-layout" class="fapp-btn alt">Reposition HUD Buttons</button>
          <button id="fp-reset-layout" class="fapp-btn warn">Reset Default Layout</button>
        </div>
      </div>
    `;
    document.getElementById('fp-cam-mode').addEventListener('change', (e) => {
      const m = e.target.value;
      this.saveManager.data.settings.cameraMode = m;
      this.saveManager.save();
      this.cameraCtrl.setMode(m);
      this.ui.updateCamButton(m);
    });
    document.getElementById('fp-btn-scale').addEventListener('input', (e) => {
      this.saveManager.data.controls.buttonScale = parseFloat(e.target.value);
      this.input.applyButtonLayout();
      this.saveManager.save();
    });
    document.getElementById('fp-edit-layout').addEventListener('click', () => {
      this.close();
      this.input.setLayoutEditing(true);
    });
    document.getElementById('fp-reset-layout').addEventListener('click', () => {
      this.saveManager.data.controls.layout = JSON.parse(JSON.stringify(DEFAULT_BUTTON_LAYOUT));
      this.saveManager.data.controls.buttonScale = 1.0;
      this.input.applyButtonLayout();
      this.saveManager.save();
      this.ui.notify('🎮 HUD layout reset to default!');
    });
  }

  _renderStuck() {
    this.body.innerHTML = `
      <div class="fapp-section">
        <div class="fapp-card">
          <p style="margin-top:0">Wedged inside a Swindon wheelie bin or wall?</p>
          <button id="fp-stuck-yes" class="fapp-btn">Yes (Respawn in place)</button>
          <button id="fp-stuck-home" class="fapp-btn alt" style="margin-top:8px">Respawn Home (Swindon)</button>
        </div>
      </div>
    `;
    document.getElementById('fp-stuck-yes').addEventListener('click', () => {
      if (this.frog) {
        const p = this.frog.getPosition();
        this.frog.teleport({ x: p.x, y: p.y + 3.0, z: p.z });
        this.frog.standUp();
        this.ui.notify('🐸 Popped free!');
      }
      this.close();
    });
    document.getElementById('fp-stuck-home').addEventListener('click', () => {
      this.close();
      const hadItem = this.frog?.heldEntity?.type || null;
      if (this.worldManager.currentZone !== 'swindon') {
        this.worldManager.loadZone('swindon', { x: 0, y: 2.5, z: 18 }).then(() => {
          if (hadItem) {
            this.worldManager.addProp(hadItem, { x: 1.2, y: 2.2, z: 18 });
            this.ui.notify(`📦 Respawned in Swindon with your ${hadItem}!`);
          }
        });
      } else {
        this.frog.teleport({ x: 0, y: 2.5, z: 18 });
        this.frog.standUp();
        this.ui.notify('🇬🇧 Teleported to Swindon spawn!');
      }
    });
  }

  _renderSettings() {
    const s = this.saveManager.data.settings;
    this.body.innerHTML = `
      <div class="fapp-section">
        <div class="fapp-card">
          <div class="setting-row">
            <span>Graphics Quality</span>
            <select id="fp-quality">
              <option value="auto" ${s.quality === 'auto' ? 'selected' : ''}>Auto (${this.quality.activeTier})</option>
              <option value="low" ${s.quality === 'low' ? 'selected' : ''}>Low</option>
              <option value="medium" ${s.quality === 'medium' ? 'selected' : ''}>Medium</option>
              <option value="high" ${s.quality === 'high' ? 'selected' : ''}>High</option>
            </select>
          </div>
          <div class="setting-row">
            <span>Master Volume</span>
            <input id="fp-vol" type="range" min="0" max="1" step="0.05" value="${s.volume}" />
          </div>
          <div class="setting-row">
            <span>SFX Volume</span>
            <input id="fp-sfx" type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" />
          </div>
          <div class="setting-row">
            <span>Time of Day</span>
            <select id="fp-time-mode">
              <option value="natural" ${s.timeMode === 'natural' ? 'selected' : ''}>Natural Cycle</option>
              <option value="frozen" ${s.timeMode === 'frozen' ? 'selected' : ''}>Frozen</option>
            </select>
          </div>
          <div class="setting-row">
            <span>Frozen Hour</span>
            <input id="fp-hour" type="range" min="0" max="23.5" step="0.5" value="${s.fixedHour}" />
          </div>
        </div>
      </div>
    `;
    document.getElementById('fp-quality').addEventListener('change', (e) => {
      s.quality = e.target.value;
      this.quality.setMode(s.quality);
      this.saveManager.save();
    });
    document.getElementById('fp-vol').addEventListener('input', (e) => {
      s.volume = parseFloat(e.target.value);
      this.audio.setVolumes(s.volume, s.sfxVolume);
      this.saveManager.save();
    });
    document.getElementById('fp-sfx').addEventListener('input', (e) => {
      s.sfxVolume = parseFloat(e.target.value);
      this.audio.setVolumes(s.volume, s.sfxVolume);
      this.saveManager.save();
    });
    document.getElementById('fp-time-mode').addEventListener('change', (e) => {
      s.timeMode = e.target.value;
      this.saveManager.save();
    });
    document.getElementById('fp-hour').addEventListener('input', (e) => {
      s.fixedHour = parseFloat(e.target.value);
      s.timeMode = 'frozen';
      document.getElementById('fp-time-mode').value = 'frozen';
      this.saveManager.save();
    });
  }

  _renderCollectables() {
    const u = this.saveManager.data.unlocks;
    let html = `<div class="fapp-section">
      <div class="fapp-card"><strong>Costumes (${u.costumes.length}/${COSTUMES.length})</strong>
      <div class="collect-grid" style="margin-top:6px">`;
    for (const c of COSTUMES) {
      const has = u.costumes.includes(c.id);
      html += `<div class="collect-slot ${has ? 'unlocked' : ''}"><div>${has ? '🐸' : '❓'}</div><div>${has ? c.name : 'Locked'}</div></div>`;
    }
    html += `</div></div><div class="fapp-card"><strong>Trophies, Microscopes & Key Items</strong><div class="collect-grid" style="margin-top:6px">`;
    for (const item of COLLECTABLES) {
      const has = (u[item.category] || []).includes(item.id);
      html += `<div class="collect-slot ${has ? 'unlocked' : ''}"><div>${has ? item.icon : '▫️'}</div><div>${has ? item.name : 'Empty Slot'}</div></div>`;
    }
    html += `</div></div></div>`;
    this.body.innerHTML = html;
  }

  _renderHideout() {
    this.body.innerHTML = `
      <div class="fapp-section">
        <div class="fapp-card">
          <p style="margin-top:0">Teleport straight back to your secret sofa in The Hideout?</p>
          <button id="fp-go-hideout" class="fapp-btn">🏠 Teleport to Hideout</button>
        </div>
      </div>
    `;
    document.getElementById('fp-go-hideout').addEventListener('click', () => {
      this.close();
      this.worldManager.loadZone('hideout');
    });
  }
}
