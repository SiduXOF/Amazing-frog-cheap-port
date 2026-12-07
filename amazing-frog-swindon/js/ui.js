import { COSTUMES } from './config.js';

export class UIManager {
  constructor(saveManager, qualityManager, audio) {
    this.saveManager = saveManager;
    this.quality = qualityManager;
    this.audio = audio;

    this.titleScreen = document.getElementById('title-screen');
    this.hud = document.getElementById('hud');
    this.fadeOverlay = document.getElementById('fade-overlay');
    this.fadeLabel = document.getElementById('fade-label');
    this.zoneEl = document.getElementById('hud-zone');
    this.timeEl = document.getElementById('hud-time');
    this.moneyEl = document.getElementById('stat-money');
    this.scpEl = document.getElementById('stat-scp');
    this.interactPrompt = document.getElementById('interact-prompt');
    this.sprintWrap = document.getElementById('sprint-meter-wrap');
    this.sprintFill = document.getElementById('sprint-meter-fill');
    this.sprintLabel = document.getElementById('sprint-meter-label');
    this.koBanner = document.getElementById('ko-banner');
    this.notifications = document.getElementById('notifications');

    this.modalOverlay = document.getElementById('modal-overlay');
    this.modalTitle = document.getElementById('modal-title');
    this.modalBody = document.getElementById('modal-body');

    this.camBtn = document.getElementById('btn-cam-mode');
    this.fphoneClockCb = null;

    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    this._checkOrientation();
  }

  _checkOrientation() {
    const tip = document.getElementById('portrait-tip');
    const dismiss = document.getElementById('btn-dismiss-portrait');
    let dismissed = false;
    const update = () => {
      if (dismissed) return;
      const isPortraitMobile = window.innerHeight > window.innerWidth && window.innerWidth < 768;
      tip.classList.toggle('hidden', !isPortraitMobile);
    };
    dismiss.addEventListener('click', () => {
      dismissed = true;
      tip.classList.add('hidden');
    });
    window.addEventListener('resize', update);
    update();
  }

  showTitle(showReset = false) {
    this.titleScreen.classList.remove('hidden');
    this.hud.classList.add('hidden');
    document.getElementById('btn-reset-save').classList.toggle('hidden', !showReset);
  }

  showHUD() {
    this.titleScreen.classList.add('hidden');
    this.hud.classList.remove('hidden');
  }

  setZoneLabel(name) {
    this.zoneEl.textContent = name;
  }

  setClock(hours) {
    const h = Math.floor(hours) % 24;
    const m = Math.floor((hours % 1) * 60);
    const str = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    const icon = h >= 6 && h < 19 ? '☀️' : '🌙';
    this.timeEl.textContent = `${icon} ${str}`;
    if (this.fphoneClockCb) this.fphoneClockCb(str);
  }

  updateStats(money, scp) {
    this.moneyEl.textContent = String(money);
    this.scpEl.textContent = String(scp);
  }

  updateCamButton(mode) {
    const names = { easy: '🎥 Easy', handheld: '📹 Handheld', vehicle: '🚗 Vehicle' };
    this.camBtn.textContent = names[mode] || '🎥 Easy';
  }

  setInteractPrompt(text) {
    if (text) {
      this.interactPrompt.textContent = `⚡ ${text}`;
      this.interactPrompt.classList.remove('hidden');
    } else {
      this.interactPrompt.classList.add('hidden');
    }
  }

  updateFrogStatus(frog) {
    const showSprint = frog.sprintCharge > 0.05;
    this.sprintWrap.classList.toggle('visible', showSprint);
    this.sprintFill.style.width = `${Math.round(frog.sprintCharge * 100)}%`;
    this.sprintLabel.textContent = frog.sprintEyesActive ? '👁️ SUPER FART READY!' : '💨 SPRINT EYES...';
    this.koBanner.classList.toggle('hidden', frog.koTimer <= 0);
  }

  notify(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    this.notifications.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  fadeOut(label = 'Loading...') {
    this.fadeLabel.textContent = label;
    this.fadeOverlay.classList.remove('hidden');
    requestAnimationFrame(() => this.fadeOverlay.classList.add('active'));
    return new Promise((r) => setTimeout(r, 340));
  }

  fadeIn() {
    this.fadeOverlay.classList.remove('active');
    return new Promise((r) => {
      setTimeout(() => {
        this.fadeOverlay.classList.add('hidden');
        r();
      }, 340);
    });
  }

  openModal(title, html) {
    this.modalTitle.textContent = title;
    this.modalBody.innerHTML = html;
    this.modalOverlay.classList.remove('hidden');
  }

  closeModal() {
    this.modalOverlay.classList.add('hidden');
  }

  openTitleSettings() {
    const s = this.saveManager.data.settings;
    this.openModal('⚙️ Game Settings', `
      <div class="setting-row">
        <span>Quality Preset</span>
        <select id="ts-quality">
          <option value="auto" ${s.quality === 'auto' ? 'selected' : ''}>Auto</option>
          <option value="low" ${s.quality === 'low' ? 'selected' : ''}>Low</option>
          <option value="medium" ${s.quality === 'medium' ? 'selected' : ''}>Medium</option>
          <option value="high" ${s.quality === 'high' ? 'selected' : ''}>High</option>
        </select>
      </div>
      <div class="setting-row">
        <span>Master Volume</span>
        <input id="ts-vol" type="range" min="0" max="1" step="0.05" value="${s.volume}" />
      </div>
      <div class="setting-row">
        <span>Time of Day</span>
        <select id="ts-time">
          <option value="natural" ${s.timeMode === 'natural' ? 'selected' : ''}>Natural Cycle</option>
          <option value="frozen" ${s.timeMode === 'frozen' ? 'selected' : ''}>Frozen Noon</option>
        </select>
      </div>
    `);
    document.getElementById('ts-quality').addEventListener('change', (e) => {
      s.quality = e.target.value;
      this.quality.setMode(s.quality);
      this.saveManager.save();
    });
    document.getElementById('ts-vol').addEventListener('input', (e) => {
      s.volume = parseFloat(e.target.value);
      this.audio.setVolumes(s.volume, s.sfxVolume);
      this.saveManager.save();
    });
    document.getElementById('ts-time').addEventListener('change', (e) => {
      s.timeMode = e.target.value;
      this.saveManager.save();
    });
  }

  openChangelogModal() {
    this.openModal('📋 Swindon Town Planning Notice Board', `
      <p><strong>Welcome to Swindon, UK!</strong><br/><em>Notice posted by Gaz and Hal from Fayju</em></p>
      <ul style="padding-left:18px;margin:8px 0">
        <li><strong>v1.0 Swindon Sandbox:</strong> Full open town, Fayju HQ, Frog Court, FArt Gallery (mind the shark!), Fart Gym, Bank of Swindon, Frozies Hotel &amp; Hideout.</li>
        <li><strong>Parkour &amp; Farts:</strong> Sprint until your eyes bulge, then jump for a Super Fart! Grab walls to climb &amp; wall-jump.</li>
        <li><strong>Coming in Prompt 2:</strong> Sewers, Shark Boss, Guns &amp; Weapons, Vehicles, and Town Gate opens!</li>
        <li><strong>Coming in Prompt 3:</strong> Moon Rocket launch, Giant Toilet secret &amp; Spaceship code!</li>
      </ul>
      <p style="font-size:0.78rem;opacity:0.8">Remember: It's Bin Day Every Day in Swindon.</p>
    `);
  }

  openBankModal(saveManager, audio) {
    const render = () => {
      const d = saveManager.data;
      this.openModal('💷 Bank of Swindon', `
        <p>Pocket Cash: <strong>£${d.money}</strong> &nbsp;|&nbsp; Bank Balance: <strong>£${d.bankBalance}</strong></p>
        <p style="font-size:0.78rem;opacity:0.85">Loyalty Milestones: Deposit £50 for Golden Frog, £100 for Hideout Piggy Bank &amp; ATM!</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          <button id="bank-dep-20" class="btn-small">Deposit £20</button>
          <button id="bank-dep-all" class="btn-small">Deposit All</button>
          <button id="bank-wd-20" class="btn-small" style="background:#3498db;color:#fff">Withdraw £20</button>
        </div>
      `);
      const checkMilestones = () => {
        if (d.bankBalance >= 50 && saveManager.unlockCostume('golden')) {
          audio.playChime(880);
          this.notify('👑 Bank Loyalty Gift: Golden Frog Costume unlocked!');
        }
        if (d.bankBalance >= 100 && !d.unlocks.bankATM) {
          d.unlocks.bankATM = true;
          saveManager.unlockCollectable('bank_piggy', 'trophies');
          audio.playChime(960);
          this.notify('🐷 Bank Loyalty Gift: Piggy Bank & ATM unlocked in your Hideout!');
        }
        saveManager.save();
        render();
      };
      document.getElementById('bank-dep-20').onclick = () => {
        const amt = Math.min(20, d.money);
        if (amt > 0) { d.money -= amt; d.bankBalance += amt; checkMilestones(); }
      };
      document.getElementById('bank-dep-all').onclick = () => {
        if (d.money > 0) { d.bankBalance += d.money; d.money = 0; checkMilestones(); }
      };
      document.getElementById('bank-wd-20').onclick = () => {
        const amt = Math.min(20, d.bankBalance);
        if (amt > 0) { d.bankBalance -= amt; d.money += amt; saveManager.save(); render(); }
      };
    };
    render();
  }

  openCostumeModal(saveManager, frog, mode = 'customise') {
    const unlocked = saveManager.data.unlocks.costumes;
    const current = saveManager.data.unlocks.currentCostume;
    let listHtml = `<p style="margin-top:0">${mode === 'customise' ? 'Blue Porta-Potty: Equip & Customise!' : 'Brown Porta-Potty: Map Costume Unlocks!'}</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">`;
    for (const c of COSTUMES) {
      const has = unlocked.includes(c.id);
      const isEq = current === c.id;
      listHtml += `
        <button class="fapp-tile ${has ? '' : 'locked'}" data-costume="${c.id}" style="padding:10px;border-color:${isEq ? '#fbc531' : ''}">
          <span class="fapp-icon">${has ? '🐸' : '🔒'}</span>
          <span class="fapp-name">${c.name}</span>
          <span style="font-size:0.62rem;opacity:0.75">${has ? (isEq ? 'EQUIPPED' : 'Tap to Wear') : c.unlockDesc}</span>
        </button>
      `;
    }
    listHtml += '</div>';
    this.openModal(mode === 'customise' ? '🔵 Blue Porta-Potty' : '🟤 Brown Porta-Potty', listHtml);
    this.modalBody.querySelectorAll('[data-costume]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.costume;
        if (!unlocked.includes(id)) {
          this.notify('🔒 Find this costume around Swindon or Narnia first!');
          return;
        }
        saveManager.data.unlocks.currentCostume = id;
        saveManager.save();
        frog.applyCostume(id);
        this.audio.playChime(720);
        this.closeModal();
        this.notify(`🐸 Equipped ${COSTUMES.find((x) => x.id === id)?.name}!`);
      });
    });
  }
}
