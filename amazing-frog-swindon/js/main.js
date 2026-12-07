import * as THREE from 'three';
import { PHYSICS } from './config.js';
import { SaveManager } from './save.js';
import { QualityManager } from './quality.js';
import { AudioManager } from './audio.js';
import { InputManager } from './input.js';
import { PhysicsWorld } from './physics.js';
import { FrogCharacter } from './frog.js';
import { CameraController } from './camera.js';
import { UIManager } from './ui.js';
import { FPhone } from './fphone.js';
import { WorldManager } from './world/worldManager.js';

class ParticlePool {
  constructor(scene, maxCount = 140) {
    this.pool = [];
    const geo = new THREE.SphereGeometry(0.28, 6, 5);
    for (let i = 0; i < maxCount; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0x7bed9f, transparent: true, opacity: 0.85 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.pool.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        grow: 1,
      });
    }
    this.cursor = 0;
  }

  _spawn(pos, vel, color, life, scaleStart = 0.6, grow = 2.0) {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % this.pool.length;
    p

---

## You

Continue exactly where you stopped, same file, no repetition

---

## AI Studio

.mesh.visible = true;
    p.mesh.position.copy(pos);
    p.mesh.scale.setScalar(scaleStart);
    p.mesh.material.color.setHex(color);
    p.mesh.material.opacity = 0.88;
    p.vel.copy(vel);
    p.life = life;
    p.maxLife = life;
    p.grow = grow;
  }

  spawnFart(pos, isSuper = false) {
    const count = isSuper ? 16 : 8;
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * (isSuper ? 6 : 3),
        Math.random() * (isSuper ? 3 : 1.5) - 0.5,
        (Math.random() - 0.5) * (isSuper ? 6 : 3)
      );
      this._spawn(
        pos.clone().add(new THREE.Vector3(0, -0.15, 0)),
        v,
        i % 2 === 0 ? 0x7bed9f : 0x2ed573,
        isSuper ? 0.85 : 0.55,
        isSuper ? 0.9 : 0.55,
        isSuper ? 3.2 : 1.8
      );
    }
  }

  spawnExplosion(pos) {
    for (let i = 0; i < 20; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * 11,
        2 + Math.random() * 9,
        (Math.random() - 0.5) * 11
      );
      const col = i < 11 ? (i % 2 ? 0xff4757 : 0xffa502) : 0x57606f;
      this._spawn(pos, v, col, 0.75 + Math.random() * 0.35, 0.9, 3.0);
    }
  }

  spawnBurst(pos, color, count = 8, speed = 4) {
    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        (Math.random() - 0.5) * speed,
        1 + Math.random() * speed * 0.8,
        (Math.random() - 0.5) * speed
      );
      this._spawn(pos, v, color, 0.45, 0.45, 1.2);
    }
  }

  update(dt) {
    for (const p of this.pool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
        continue;
      }
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.multiplyScalar(0.95);
      const ratio = 1 - p.life / p.maxLife;
      p.mesh.scale.addScalar(p.grow * dt);
      p.mesh.material.opacity = Math.max(0, 0.88 * (1 - ratio));
    }
  }
}

async function bootstrap() {
  const container = document.getElementById('game-container');
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.15, 280);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const saveManager = new SaveManager();
  const audio = new AudioManager();
  const s = saveManager.data.settings;
  audio.setVolumes(s.volume, s.sfxVolume);

  let ui;
  const quality = new QualityManager(renderer, (newTier) => {
    if (ui) ui.notify(`⚡ Auto-adjusted graphics to ${newTier.toUpperCase()} for smooth FPS!`);
  });
  quality.setMode(s.quality);

  ui = new UIManager(saveManager, quality, audio);
  const input = new InputManager(saveManager);
  const particles = new ParticlePool(scene, 140);
  const physics = new PhysicsWorld(scene, audio, particles);
  await physics.init();

  const frog = new FrogCharacter(physics, scene, audio, particles);
  const cameraCtrl = new CameraController(camera, physics);
  cameraCtrl.setMode(s.cameraMode);
  ui.updateCamButton(s.cameraMode);

  const fphone = new FPhone({ saveManager, qualityManager: quality, audio, input, cameraCtrl, ui });
  ui.fphoneClockCb = (str) => fphone.setClock(str);

  const worldManager = new WorldManager({
    scene,
    physics,
    audio,
    particles,
    saveManager,
    ui,
    fphone,
    frog,
    cameraCtrl,
  });
  fphone.bindWorld(worldManager, frog);

  physics.playerExplosionCb = (center, radius, force) => {
    const fp = frog.getPosition();
    const d = fp.distanceTo(center);
    if (d < radius && d > 0.05) {
      const dir = fp.clone().sub(center).normalize();
      const falloff = 1 - d / radius;
      frog.koTimer = 1.4;
      frog.torso.wakeUp();
      frog.torso.applyImpulse({
        x: dir.x * force * falloff * 1.4,
        y: Math.max(0.4, dir.y) * force * falloff * 1.6,
        z: dir.z * force * falloff * 1.4,
      }, true);
    }
  };

  let gameRunning = false;
  let worldLoaded = false;

  ui.showTitle(saveManager.hasSavedData());

  document.getElementById('btn-play').addEventListener('click', async () => {
    audio.init();
    audio.playCroak(1.0);
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock('landscape').catch(() => {});
    }
    ui.showHUD();
    if (!worldLoaded) {
      worldLoaded = true;
      await worldManager.loadZone(saveManager.data.zone || 'hideout');
    }
    gameRunning = true;
  });

  document.getElementById('btn-title-settings').addEventListener('click', () => {
    audio.init();
    audio.playClick();
    ui.openTitleSettings();
  });

  document.getElementById('btn-reset-save').addEventListener('click', () => {
    audio.playClick();
    saveManager.reset();
    worldLoaded = false;
    ui.showTitle(false);
    ui.notify('🗑️ Save data reset!');
  });

  document.getElementById('btn-cam-mode').addEventListener('click', () => {
    audio.playClick();
    const mode = cameraCtrl.cycleMode();
    saveManager.data.settings.cameraMode = mode;
    saveManager.save();
    ui.updateCamButton(mode);
  });

  document.getElementById('btn-hud-menu').addEventListener('click', () => {
    audio.playClick();
    gameRunning = false;
    ui.showTitle(true);
  });

  document.getElementById('btn-layout-done').addEventListener('click', () => {
    audio.playClick();
    input.setLayoutEditing(false);
    ui.notify('✅ HUD button layout saved!');
  });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    quality.applyToRenderer();
  });

  let lastTime = performance.now();
  let accum = 0;

  function animate(now) {
    requestAnimationFrame(animate);
    const rawDt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;

    if (!gameRunning || !worldLoaded) {
      renderer.render(scene, camera);
      return;
    }

    if (input.consumePress('phone')) {
      fphone.toggle();
    }

    if (!fphone.isOpen && !worldManager.transitioning) {
      quality.update(rawDt);
      accum = Math.min(accum + rawDt, PHYSICS.MAX_ACCUM);

      while (accum >= PHYSICS.FIXED_DT) {
        frog.update(PHYSICS.FIXED_DT, input, cameraCtrl.yaw);
        physics.step(
          PHYSICS.FIXED_DT,
          frog.getPosition(),
          quality.preset.propActiveRadius,
          quality.preset.physicsSubsteps,
          frog
        );
        accum -= PHYSICS.FIXED_DT;
      }

      worldManager.update(rawDt, input, quality.preset);
      particles.update(rawDt);
      cameraCtrl.update(rawDt, frog, input);

      ui.updateFrogStatus(frog);
      ui.updateStats(saveManager.data.money, saveManager.data.scp);
    }

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);
}

bootstrap();
