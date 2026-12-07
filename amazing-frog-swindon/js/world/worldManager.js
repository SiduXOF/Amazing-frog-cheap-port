import * as THREE from 'three';
import { ZONES } from '../config.js';
import { buildHideoutZone } from './hideout.js';
import { buildSwindonZone, buildSwindonInterior } from './swindon.js';

export class WorldManager {
  constructor({ scene, physics, audio, particles, saveManager, ui, fphone, frog, cameraCtrl }) {
    this.scene = scene;
    this.physics = physics;
    this.audio = audio;
    this.particles = particles;
    this.saveManager = saveManager;
    this.ui = ui;
    this.fphone = fphone;
    this.frog = frog;
    this.cameraCtrl = cameraCtrl;

    this.zoneGroup = new THREE.Group();
    this.scene.add(this.zoneGroup);

    this.currentZone = 'hideout';
    this.interactables = [];
    this.cannons = [];
    this.npcs = [];
    this.sharks = [];
    this.auroraMeshes = [];
    this.transitioning = false;

    this.timeHours = saveManager.data.settings.fixedHour || 12.5;
    this._setupSkyAndLights();
  }

  _setupSkyAndLights() {
    this.hemiLight = new THREE.HemisphereLight(0xdff9ff, 0x3b4d2b, 0.85);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfff5d6, 1.15);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(512, 512);
    const d = 22;
    this.dirLight.shadow.camera.left = -d;
    this.dirLight.shadow.camera.right = d;
    this.dirLight.shadow.camera.top = d;
    this.dirLight.shadow.camera.bottom = -d;
    this.dirLight.shadow.camera.near = 2;
    this.dirLight.shadow.camera.far = 90;
    this.dirLight.shadow.bias = -0.001;
    this.scene.add(this.dirLight);
    this.scene.add(this.dirLight.target);

    this.skyGroup = new THREE.Group();
    this.sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(5, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffeaa7 })
    );
    this.moonMesh = new THREE.Mesh(
      new THREE.SphereGeometry(3.8, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xdff9fb })
    );
    this.skyGroup.add(this.sunMesh, this.moonMesh);

    this.cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 });
    const cloudGeo = new THREE.BoxGeometry(10, 2.2, 6);
    for (let i = 0; i < 16; i++) {
      const c = new THREE.Mesh(cloudGeo, cloudMat);
      c.position.set((Math.random() - 0.5) * 240, 48 + Math.random() * 14, (Math.random() - 0.5) * 240);
      c.scale.set(0.8 + Math.random() * 1.6, 1, 0.7 + Math.random() * 1.2);
      this.cloudGroup.add(c);
    }
    this.skyGroup.add(this.cloudGroup);
    this.scene.add(this.skyGroup);
  }

  makeSignTexture(text, bg = '#273c75', fg = '#ffffff', sub = '') {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 248, 120);
    ctx.fillStyle = fg;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, sub ? 48 : 64, 232);
    if (sub) {
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(sub, 128, 88, 232);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  addStaticBox(pos, size, color, { rotY = 0, tex = null, noCollider = false, emissive = 0x000000 } = {}) {
    const geo = new THREE.BoxGeometry(size.x, size.y, size.z);
    const mat = new THREE.MeshLambertMaterial({
      color,
      map: tex || null,
      emissive,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos.x, pos.y, pos.z);
    mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    if (size.y > 0.6) mesh.castShadow = true;
    this.zoneGroup.add(mesh);

    if (!noCollider) {
      this.physics.addStaticBox(pos, { x: size.x / 2, y: size.y / 2, z: size.z / 2 }, rotY);
    }
    return mesh;
  }

  addSign(pos, size, rotY, text, bg, fg, sub = '') {
    const tex = this.makeSignTexture(text, bg, fg, sub);
    return this.addStaticBox(pos, size, 0xffffff, { rotY, tex, noCollider: true });
  }

  addInteractable(pos, radius, label, onInteract) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.65, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbc531, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, pos.y + 0.06, pos.z);
    this.zoneGroup.add(ring);

    this.interactables.push({
      pos: new THREE.Vector3(pos.x, pos.y, pos.z),
      radius,
      label,
      onInteract,
      ring,
    });
  }

  addTrampoline(pos, radius = 1.9, bounceVel = 22) {
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius * 1.06, 0.35, 16),
      new THREE.MeshLambertMaterial({ color: 0x2f3640 })
    );
    base.position.set(pos.x, pos.y + 0.18, pos.z);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.85, radius * 0.85, 0.4, 16),
      new THREE.MeshLambertMaterial({ color: 0xfbc531 })
    );
    pad.position.set(pos.x, pos.y + 0.2, pos.z);
    this.zoneGroup.add(base, pad);
    this.physics.addStaticBox({ x: pos.x, y: pos.y + 0.2, z: pos.z }, { x: radius * 0.8, y: 0.2, z: radius * 0.8 });
    this.physics.toys.push({ kind: 'trampoline', pos: new THREE.Vector3(pos.x, pos.y + 0.4, pos.z), radius: radius + 0.3, bounceVel });
  }

  addJumpPad(pos, bounceVel = 27) {
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.28, 2.0),
      new THREE.MeshLambertMaterial({ color: 0x00d2d3, emissive: 0x004d4d })
    );
    pad.position.set(pos.x, pos.y + 0.14, pos.z);
    this.zoneGroup.add(pad);
    this.physics.addStaticBox({ x: pos.x, y: pos.y + 0.14, z: pos.z }, { x: 1.0, y: 0.14, z: 1.0 });
    this.physics.toys.push({ kind: 'jumppad', pos: new THREE.Vector3(pos.x, pos.y + 0.28, pos.z), radius: 1.45, bounceVel });
  }

  addFan(pos, height = 13, strength = 44) {
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.5, 0.4, 12),
      new THREE.MeshLambertMaterial({ color: 0x718093 })
    );
    housing.position.set(pos.x, pos.y + 0.2, pos.z);
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(2.3, 0.08, 0.32),
      new THREE.MeshLambertMaterial({ color: 0xe1b12c })
    );
    blade.position.set(pos.x, pos.y + 0.45, pos.z);
    this.zoneGroup.add(housing, blade);
    this.physics.addStaticBox({ x: pos.x, y: pos.y + 0.2, z: pos.z }, { x: 1.2, y: 0.2, z: 1.2 });
    this.physics.toys.push({ kind: 'fan', pos: new THREE.Vector3(pos.x, pos.y, pos.z), radius: 1.85, height, strength, bladeMesh: blade });
  }

  addExplodingBarrel(pos) {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.42, 1.15, 10),
      new THREE.MeshLambertMaterial({ color: 0xe84118 })
    );
    mesh.castShadow = true;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.43, 0.43, 0.2, 10),
      new THREE.MeshLambertMaterial({ color: 0xfbc531 })
    );
    mesh.add(band);
    this.zoneGroup.add(mesh);

    const ent = this.physics.addDynamicProp({
      mesh,
      shape: 'cylinder',
      halfExtents: { x: 0.42, y: 0.57, z: 0.42 },
      radius: 0.42,
      pos,
      mass: 10,
      type: 'barrel',
      userData: { fuse: 0, exploded: false },
    });
    this.physics.toys.push({ kind: 'barrel', entity: ent });
    return ent;
  }

  addBalloon(pos, color = 0xff6b81) {
    const mesh = new THREE.Group();
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), new THREE.MeshLambertMaterial({ color }));
    const str = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.8, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    str.position.y = -0.65;
    mesh.add(bulb, str);
    this.zoneGroup.add(mesh);
    const ent = this.physics.addDynamicProp({
      mesh,
      shape: 'sphere',
      radius: 0.42,
      pos,
      mass: 1.2,
      restitution: 0.85,
      linearDamping: 0.65,
      type: 'balloon',
    });
    this.physics.toys.push({ kind: 'balloon', entity: ent, maxHeight: pos.y + 12 });
    return ent;
  }

  addBreakableBox(pos, color = 0x4cd137, onBreak = null) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.95, 0.95),
      new THREE.MeshLambertMaterial({ color })
    );
    mesh.castShadow = true;
    this.zoneGroup.add(mesh);
    return this.physics.addDynamicProp({
      mesh,
      shape: 'box',
      halfExtents: { x: 0.47, y: 0.47, z: 0.47 },
      pos,
      mass: 6,
      type: 'breakable',
      userData: { onBreak },
    });
  }

  addCannon(pos, yaw = 0, label = 'Cannon') {
    const grp = new THREE.Group();
    grp.position.set(pos.x, pos.y, pos.z);
    grp.rotation.y = yaw;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.6), new THREE.MeshLambertMaterial({ color: 0x353b48 }));
    base.position.y = 0.4;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 2.2, 10), new THREE.MeshLambertMaterial({ color: 0x1e272e }));
    barrel.rotation.x = Math.PI / 3;
    barrel.position.set(0, 1.15, 0.4);
    grp.add(base, barrel);
    this.zoneGroup.add(grp);
    this.physics.addStaticBox({ x: pos.x, y: pos.y + 0.4, z: pos.z }, { x: 0.7, y: 0.4, z: 0.8 }, yaw);

    const cannonState = {
      pos: new THREE.Vector3(pos.x, pos.y, pos.z),
      yaw,
      pitch: 0.68,
      grp,
      barrel,
      seatPos: new THREE.Vector3(pos.x, pos.y + 1.4, pos.z),
      onFire: (frog) => {
        frog.inVehicle = null;
        this.frog.yaw = cannonState.yaw;
        const dir = new THREE.Vector3(
          Math.sin(cannonState.yaw) * Math.cos(cannonState.pitch),
          Math.sin(cannonState.pitch),
          Math.cos(cannonState.yaw) * Math.cos(cannonState.pitch)
        ).normalize();
        const launchPos = cannonState.pos.clone().add(new THREE.Vector3(0, 1.8, 0)).addScaledVector(dir, 1.8);
        frog.teleport(launchPos);
        frog.torso.setLinvel({ x: dir.x * 36, y: dir.y * 36 + 5, z: dir.z * 36 }, true);
        this.audio.playExplosion(false);
        this.particles.spawnExplosion(launchPos);
        this.ui.notify('💥 BOOM! Keep tapping JUMP to fart farther!');
      },
    };
    this.cannons.push(cannonState);

    this.addInteractable(pos, 2.6, `Enter ${label}`, () => {
      this.frog.releaseGrab();
      this.frog.inVehicle = cannonState;
      this.ui.notify('💣 Aim with Left Stick, press FIRE/JUMP to launch!');
    });
    return cannonState;
  }

  addProp(kind, pos) {
    let mesh;
    let half = { x: 0.45, y: 0.45, z: 0.45 };
    let shape = 'box';
    let radius = 0.45;
    let mass = 7;
    let rest = 0.25;

    if (kind === 'fridge') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.75, 0.85), new THREE.MeshLambertMaterial({ color: 0xf5f6fa }));
      half = { x: 0.47, y: 0.87, z: 0.42 };
      mass = 18;
    } else if (kind === 'bin') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.65), new THREE.MeshLambertMaterial({ color: 0x27ae60 }));
      half = { x: 0.32, y: 0.52, z: 0.32 };
      mass = 8;
    } else if (kind === 'chair') {
      mesh = new THREE.Group();
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), new THREE.MeshLambertMaterial({ color: 0xcd6133 }));
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.1), new THREE.MeshLambertMaterial({ color: 0xcd6133 }));
      back.position.set(0, 0.3, -0.25);
      mesh.add(seat, back);
      half = { x: 0.3, y: 0.35, z: 0.3 };
      mass = 5;
    } else if (kind === 'ball') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshLambertMaterial({ color: 0xe67e22 }));
      shape = 'sphere';
      radius = 0.4;
      mass = 2.5;
      rest = 0.82;
    } else if (kind === 'cone') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 8), new THREE.MeshLambertMaterial({ color: 0xff5252 }));
      half = { x: 0.28, y: 0.4, z: 0.28 };
      mass = 2.2;
    } else if (kind === 'dumpster') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 1.1), new THREE.MeshLambertMaterial({ color: 0x218c74 }));
      half = { x: 0.95, y: 0.57, z: 0.55 };
      mass = 26;
    } else if (kind === 'barbell') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.35, 0.35), new THREE.MeshLambertMaterial({ color: 0x2f3640 }));
      half = { x: 0.75, y: 0.2, z: 0.2 };
      mass = 14;
    } else {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshLambertMaterial({ color: 0xb8864b }));
      half = { x: 0.45, y: 0.45, z: 0.45 };
      mass = 7;
    }
    mesh.castShadow = true;
    this.zoneGroup.add(mesh);
    return this.physics.addDynamicProp({ mesh, shape, halfExtents: half, radius, pos, mass, restitution: rest, type: kind });
  }

  addNPC(kind, pos) {
    const colorMap = { frog: 0x44bd32, cat: 0xe1b12c, pig: 0xf78fb3 };
    const mesh = new THREE.Group();
    const mat = new THREE.MeshLambertMaterial({ color: colorMap[kind] || 0x44bd32 });
    const body = new THREE.Mesh(
      kind === 'frog' ? new THREE.BoxGeometry(0.65, 0.9, 0.45) : new THREE.BoxGeometry(0.55, 0.45, 0.85),
      mat
    );
    const eye1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    const eye2 = eye1.clone();
    eye1.position.set(-0.15, kind === 'frog' ? 0.4 : 0.2, 0.26);
    eye2.position.set(0.15, kind === 'frog' ? 0.4 : 0.2, 0.26);
    mesh.add(body, eye1, eye2);
    mesh.castShadow = true;
    this.zoneGroup.add(mesh);

    const R = this.physics.RAPIER;
    const bd = R.RigidBodyDesc.dynamic()
      .setTranslation(pos.x, pos.y, pos.z)
      .setLinearDamping(0.4)
      .setAngularDamping(1.2);
    const rb = this.physics.world.createRigidBody(bd);
    const cd = R.ColliderDesc.cuboid(0.32, kind === 'frog' ? 0.45 : 0.24, 0.35)
      .setMass(5.0)
      .setCollisionGroups(this.physics.RAPIER ? 0x0010ffff : 0);
    // Use proper NPC interaction group
    cd.setCollisionGroups((0x0010 << 16) | 0x001f);
    this.physics.world.createCollider(cd, rb);

    const npc = {
      kind,
      torso: rb,
      mesh,
      yaw: Math.random() * Math.PI * 2,
      timer: 1 + Math.random() * 3,
      walking: Math.random() > 0.35,
      ragdollTimer: 0,
    };
    this.physics.npcRagdolls.push(npc);
    this.npcs.push(npc);
    return npc;
  }

  async loadZone(zoneId, customSpawn = null) {
    if (this.transitioning) return;
    this.transitioning = true;

    const info = ZONES[zoneId] || ZONES.swindon;
    await this.ui.fadeOut(info.name);

    this.frog.releaseGrab();
    this.frog.inVehicle = null;
    while (this.zoneGroup.children.length) {
      const ch = this.zoneGroup.children[0];
      this.zoneGroup.remove(ch);
    }
    this.interactables = [];
    this.cannons = [];
    this.npcs = [];
    this.sharks = [];
    this.auroraMeshes = [];
    this.physics.clearZone();

    this.currentZone = zoneId;
    this.saveManager.data.zone = zoneId;
    this.saveManager.save();

    let spawnPos = { x: 0, y: 2.5, z: 0 };
    let spawnYaw = 0;

    if (zoneId === 'hideout' || zoneId === 'costume_room' || zoneId === 'narnia' || zoneId === 'backyard') {
      const res = buildHideoutZone(this, zoneId);
      spawnPos = res.spawnPos;
      spawnYaw = res.spawnYaw;
    } else if (zoneId === 'swindon') {
      const res = buildSwindonZone(this);
      spawnPos = customSpawn || res.spawnPos;
      spawnYaw = res.spawnYaw;
    } else {
      const res = buildSwindonInterior(this, zoneId);
      spawnPos = res.spawnPos;
      spawnYaw = res.spawnYaw;
    }

    this.frog.spawn(spawnPos, spawnYaw);
    this.frog.applyCostume(this.saveManager.data.unlocks.currentCostume);
    this.cameraCtrl.snapBehind(this.frog);
    this.ui.setZoneLabel(info.name);
    this._applyAtmosphere();

    await this.ui.fadeIn();
    this.transitioning = false;
  }

  _applyAtmosphere() {
    const info = ZONES[this.currentZone] || ZONES.swindon;
    const isOutdoor = info.outdoor;
    this.skyGroup.visible = isOutdoor && !info.aurora;
    if (!isOutdoor || info.aurora) {
      this.scene.background = new THREE.Color(info.sky);
      this.scene.fog = new THREE.Fog(info.fog, 28, 120);
      this.hemiLight.intensity = info.aurora ? 0.75 : 0.95;
      this.dirLight.intensity = info.aurora ? 0.45 : 0.8;
    }
  }

  update(dt, input, qualityPreset) {
    const info = ZONES[this.currentZone] || ZONES.swindon;
    const playerPos = this.frog.getPosition();

    if (this.frog.inVehicle) {
      const c = this.frog.inVehicle;
      const m = input.getMoveVector();
      c.yaw -= m.x * dt * 1.4;
      c.pitch = Math.max(0.2, Math.min(1.25, c.pitch + m.y * dt * 0.9));
      c.grp.rotation.y = c.yaw;
      c.barrel.rotation.x = Math.PI / 2 - c.pitch;
    }

    if (this.frog.inVehicle && input.consumePress('exitVehicle')) {
      this.frog.teleport(this.frog.inVehicle.pos.clone().add(new THREE.Vector3(2, 1.5, 0)));
      this.frog.inVehicle = null;
    }

    let closest = null;
    let bestD = Infinity;
    for (const inter of this.interactables) {
      const d = inter.pos.distanceTo(playerPos);
      if (d < inter.radius && d < bestD) {
        bestD = d;
        closest = inter;
      }
      inter.ring.rotation.z += dt * 1.5;
    }
    this.ui.setInteractPrompt(closest ? closest.label : null);
    if (closest && !this.frog.inVehicle && input.consumePress('interact')) {
      closest.onInteract();
    }

    input.setContext({
      inVehicle: !!this.frog.inVehicle,
      canInteract: !!closest,
      holdingProp: !!this.frog.heldEntity,
      knockedOut: this.frog.koTimer > 0,
    });

    for (const npc of this.npcs) {
      const t = npc.torso.translation();
      const r = npc.torso.rotation();
      npc.mesh.position.set(t.x, t.y, t.z);
      npc.mesh.quaternion.set(r.x, r.y, r.z, r.w);

      const dist = Math.hypot(t.x - playerPos.x, t.z - playerPos.z);
      if (dist > qualityPreset.propActiveRadius) continue;

      if (npc.ragdollTimer > 0) {
        npc.ragdollTimer -= dt;
        continue;
      }

      npc.timer -= dt;
      if (npc.timer <= 0) {
        npc.timer = 1.5 + Math.random() * 3.5;
        npc.walking = Math.random() > 0.35;
        npc.yaw += (Math.random() - 0.5) * 2.2;
      }

      const v = npc.torso.linvel();
      if (npc.walking) {
        const spd = npc.kind === 'cat' ? 3.4 : 2.3;
        npc.torso.setLinvel({
          x: Math.sin(npc.yaw) * spd,
          y: v.y,
          z: Math.cos(npc.yaw) * spd,
        }, true);
      }
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), npc.yaw);
      npc.torso.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true);
    }

    for (const s of this.sharks) {
      s.angle += dt * 0.75;
      s.mesh.position.x = s.center.x + Math.cos(s.angle) * s.radius;
      s.mesh.position.z = s.center.z + Math.sin(s.angle) * s.radius;
      s.mesh.rotation.y = -s.angle;
    }

    for (const a of this.auroraMeshes) {
      a.material.opacity = 0.42 + Math.sin(performance.now() * 0.0018 + a.userData.phase) * 0.16;
      a.position.x += Math.sin(performance.now() * 0.0007 + a.userData.phase) * dt * 0.8;
    }

    const settings = this.saveManager.data.settings;
    if (settings.timeMode === 'natural') {
      this.timeHours = (this.timeHours + dt * 0.08) % 24;
    } else {
      this.timeHours = settings.fixedHour;
    }
    this.ui.setClock(this.timeHours);

    if (info.outdoor && !info.aurora) {
      const angle = ((this.timeHours - 6) / 24) * Math.PI * 2;
      const sunY = Math.sin(angle);
      const sunX = Math.cos(angle);
      this.sunMesh.position.set(playerPos.x + sunX * 110, sunY * 110, playerPos.z - 50);
      this.moonMesh.position.set(playerPos.x - sunX * 110, -sunY * 110, playerPos.z - 50);
      this.cloudGroup.position.set(playerPos.x, 0, playerPos.z);

      const dayFactor = THREE.MathUtils.clamp((sunY + 0.2) / 0.7, 0, 1);
      const daySky = new THREE.Color(0x74b9ff);
      const duskSky = new THREE.Color(0xe17055);
      const nightSky = new THREE.Color(0x0d1526);
      let skyCol;
      if (dayFactor > 0.35) {
        skyCol = duskSky.clone().lerp(daySky, (dayFactor - 0.35) / 0.65);
      } else {
        skyCol = nightSky.clone().lerp(duskSky, dayFactor / 0.35);
      }
      this.scene.background = skyCol;
      this.scene.fog = new THREE.Fog(skyCol.getHex(), qualityPreset.drawDistance * 0.42, qualityPreset.drawDistance);
      this.hemiLight.intensity = 0.28 + dayFactor * 0.65;
      this.dirLight.intensity = 0.2 + dayFactor * 1.0;
      this.dirLight.position.set(
        playerPos.x + (sunY > 0 ? sunX : -sunX) * 35,
        Math.max(12, Math.abs(sunY) * 45),
        playerPos.z - 18
      );
      this.dirLight.target.position.copy(playerPos);
    } else {
      this.dirLight.position.set(playerPos.x + 10, playerPos.y + 18, playerPos.z + 8);
      this.dirLight.target.position.copy(playerPos);
    }
  }
}
