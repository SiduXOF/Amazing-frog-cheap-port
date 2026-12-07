export class InputManager {
  constructor(saveManager) {
    this.saveManager = saveManager;
    this.moveX = 0;
    this.moveY = 0;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;

    this.held = {
      sprint: false,
      grab: false,
    };
    this.justPressed = {
      jump: false,
      interact: false,
      stand: false,
      hit: false,
      phone: false,
      exitVehicle: false,
    };

    this.keys = new Set();
    this.joyTouchId = null;
    this.lookTouchId = null;
    this.lastLookX = 0;
    this.lastLookY = 0;
    this.mouseLooking = false;

    this.editingLayout = false;
    this.dragBtnState = null;

    this.joyZone = document.getElementById('joystick-zone');
    this.joyBase = document.getElementById('joystick-base');
    this.joyStick = document.getElementById('joystick-stick');
    this.lookZone = document.getElementById('look-zone');

    this.buttons = {};
    document.querySelectorAll('.act-btn[data-btn]').forEach((el) => {
      this.buttons[el.dataset.btn] = el;
    });

    this.applyButtonLayout();
    this._bindTouch();
    this._bindKeyboardMouse();
  }

  applyButtonLayout() {
    const layout = this.saveManager.data.controls.layout;
    const scale = this.saveManager.data.controls.buttonScale || 1.0;
    for (const [key, el] of Object.entries(this.buttons)) {
      const pos = layout[key];
      if (!pos) continue;
      el.style.left = `${pos.x}%`;
      el.style.top = `${pos.y}%`;
      el.style.setProperty('--btn-scale', String(scale));
    }
  }

  setLayoutEditing(enabled) {
    this.editingLayout = enabled;
    const banner = document.getElementById('layout-edit-banner');
    banner.classList.toggle('hidden', !enabled);
    for (const el of Object.values(this.buttons)) {
      el.classList.toggle('editing', enabled);
    }
  }

  setContext({ inVehicle = false, canInteract = false, holdingProp = false, knockedOut = false }) {
    const interactBtn = this.buttons.interact;
    const exitBtn = this.buttons.exitVehicle;
    const hitBtn = this.buttons.hit;
    const jumpBtn = this.buttons.jump;
    const standBtn = this.buttons.stand;

    if (interactBtn) interactBtn.classList.toggle('hidden', !canInteract || inVehicle);
    if (exitBtn) exitBtn.classList.toggle('hidden', !inVehicle);

    if (hitBtn) {
      const icon = hitBtn.querySelector('.act-icon');
      const lbl = hitBtn.querySelector('.act-label');
      if (inVehicle) {
        icon.textContent = '💥';
        lbl.textContent = 'FIRE';
      } else if (holdingProp) {
        icon.textContent = '☄️';
        lbl.textContent = 'THROW';
      } else {
        icon.textContent = '👊';
        lbl.textContent = 'HIT';
      }
    }

    if (jumpBtn) {
      const lbl = jumpBtn.querySelector('.act-label');
      lbl.textContent = knockedOut ? 'WIGGLE' : 'JUMP';
    }
    if (standBtn) {
      standBtn.style.opacity = knockedOut ? '1' : '0.82';
    }
  }

  _bindTouch() {
    this.joyZone.addEventListener('touchstart', (e) => {
      if (this.editingLayout) return;
      for (const t of e.changedTouches) {
        if (this.joyTouchId === null) {
          this.joyTouchId = t.identifier;
          this._updateJoyFromPoint(t.clientX, t.clientY);
        }
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this._updateJoyFromPoint(t.clientX, t.clientY);
        } else if (t.identifier === this.lookTouchId) {
          this.lookDeltaX += t.clientX - this.lastLookX;
          this.lookDeltaY += t.clientY - this.lastLookY;
          this.lastLookX = t.clientX;
          this.lastLookY = t.clientY;
        }
      }
    }, { passive: true });

    const endTouch = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.joyTouchId) {
          this.joyTouchId = null;
          this.moveX = 0;
          this.moveY = 0;
          this.joyStick.style.transform = 'translate(0px, 0px)';
        }
        if (t.identifier === this.lookTouchId) {
          this.lookTouchId = null;
        }
      }
    };
    window.addEventListener('touchend', endTouch, { passive: true });
    window.addEventListener('touchcancel', endTouch, { passive: true });

    this.lookZone.addEventListener('touchstart', (e) => {
      if (this.editingLayout) return;
      for (const t of e.changedTouches) {
        if (this.lookTouchId === null) {
          this.lookTouchId = t.identifier;
          this.lastLookX = t.clientX;
          this.lastLookY = t.clientY;
        }
      }
    }, { passive: true });

    for (const [name, el] of Object.entries(this.buttons)) {
      const press = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (this.editingLayout) {
          const pt = ev.touches ? ev.touches[0] : ev;
          this.dragBtnState = { name, el, startX: pt.clientX, startY: pt.clientY };
          return;
        }
        el.classList.add('active');
        if (name in this.held) this.held[name] = true;
        if (name in this.justPressed) this.justPressed[name] = true;
      };
      const release = (ev) => {
        if (this.editingLayout) return;
        if (ev) ev.stopPropagation();
        el.classList.remove('active');
        if (name in this.held) this.held[name] = false;
      };
      el.addEventListener('touchstart', press, { passive: false });
      el.addEventListener('touchend', release, { passive: true });
      el.addEventListener('touchcancel', release, { passive: true });
      el.addEventListener('mousedown', press);
      el.addEventListener('mouseup', release);
      el.addEventListener('mouseleave', release);
    }

    const moveEdit = (clientX, clientY) => {
      if (!this.editingLayout || !this.dragBtnState) return;
      const xp = Math.max(8, Math.min(95, (clientX / window.innerWidth) * 100));
      const yp = Math.max(12, Math.min(92, (clientY / window.innerHeight) * 100));
      this.dragBtnState.el.style.left = `${xp.toFixed(1)}%`;
      this.dragBtnState.el.style.top = `${yp.toFixed(1)}%`;
      this.saveManager.data.controls.layout[this.dragBtnState.name] = {
        x: Number(xp.toFixed(1)),
        y: Number(yp.toFixed(1)),
      };
    };
    window.addEventListener('touchmove', (e) => {
      if (this.editingLayout && this.dragBtnState && e.touches[0]) {
        moveEdit(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('mousemove', (e) => {
      if (this.editingLayout && this.dragBtnState) moveEdit(e.clientX, e.clientY);
    });
    const endEdit = () => {
      if (this.dragBtnState) {
        this.dragBtnState = null;
        this.saveManager.save();
      }
    };
    window.addEventListener('touchend', endEdit);
    window.addEventListener('mouseup', endEdit);
  }

  _updateJoyFromPoint(cx, cy) {
    const rect = this.joyBase.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.44;
    let dx = cx - ox;
    let dy = cy - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    this.joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
    this.moveX = dx / maxR;
    this.moveY = -dy / maxR;
  }

  _bindKeyboardMouse() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      const code = e.code;
      this.keys.add(code);
      if (code === 'Space') this.justPressed.jump = true;
      if (code === 'KeyF') this.justPressed.interact = true;
      if (code === 'KeyR') this.justPressed.stand = true;
      if (code === 'KeyQ') this.justPressed.hit = true;
      if (code === 'Tab' || code === 'KeyP') {
        e.preventDefault();
        this.justPressed.phone = true;
      }
      if (code === 'KeyX') this.justPressed.exitVehicle = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.held.sprint = true;
      if (code === 'KeyE' || code === 'KeyG') this.held.grab = true;
    });

    window.addEventListener('keyup', (e) => {
      const code = e.code;
      this.keys.delete(code);
      if (code === 'ShiftLeft' || code === 'ShiftRight') this.held.sprint = false;
      if (code === 'KeyE' || code === 'KeyG') this.held.grab = false;
    });

    this.lookZone.addEventListener('mousedown', (e) => {
      if (this.editingLayout) return;
      this.mouseLooking = true;
      this.lastLookX = e.clientX;
      this.lastLookY = e.clientY;
    });
    window.addEventListener('mousemove', (e) => {
      if (!this.mouseLooking) return;
      this.lookDeltaX += e.clientX - this.lastLookX;
      this.lookDeltaY += e.clientY - this.lastLookY;
      this.lastLookX = e.clientX;
      this.lastLookY = e.clientY;
    });
    window.addEventListener('mouseup', () => {
      this.mouseLooking = false;
    });
  }

  getMoveVector() {
    let x = this.moveX;
    let y = this.moveY;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) y += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) y -= 1;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  consumeLookDelta() {
    const dx = this.lookDeltaX;
    const dy = this.lookDeltaY;
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    return { dx, dy };
  }

  consumePress(name) {
    const v = !!this.justPressed[name];
    this.justPressed[name] = false;
    return v;
  }
}
