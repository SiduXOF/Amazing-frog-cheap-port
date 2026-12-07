import * as THREE from 'three';
import { COSTUMES, GROUPS } from './config.js';

export class FrogCharacter {
  constructor(physics, scene, audio, particles) {
    this.physics = physics;
    this.scene = scene;
    this.audio = audio;
    this.particles = particles;

    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.parts = {};
    this.meshes = {};
    this.joints = [];
    this.hatGroup = new THREE.Group();

    this.grabJoint = null;
    this.heldEntity = null;
    this.inVehicle = null;

    this.yaw = 0;
    this.sprintCharge = 0;
    this.sprintEyesActive = false;
    this.airFartCooldown = 0;
    this.koTimer = 0;
    this.wiggleCount = 0;
    this.grounded = false;
    this.wasInWater = false;
    this.lastVelY = 0;
    this.walkPhase = 0;
    this.hitCooldown = 0;

    this.currentCostume = 'classic';
    this._buildVisuals();
  }

  _buildVisuals() {
    this.matSkin = new THREE.MeshLambertMaterial({ color: 0x4cd137 });
    this.matBelly = new THREE.MeshLambertMaterial({ color: 0xc2ff91 });
    this.matEyeWhite = new THREE.MeshLambertMaterial({ color: 0xffffff });
    this.matPupil = new THREE.MeshLambertMaterial({ color: 0x111511 });
    this.matMouth = new THREE.MeshLambertMaterial({ color: 0x183815 });

    const torsoMesh = new THREE.Group();
    const bodyBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.72, 0.48), this.matSkin);
    bodyBox.castShadow = true;
    torsoMesh.add(bodyBox);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.1), this.matBelly);
    belly.position.set(0, -0.02, 0.22);
    torsoMesh.add(belly);
    this.group.add(torsoMesh);
    this.meshes.torso = torsoMesh;

    const headMesh = new THREE.Group();
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.64), this.matSkin);
    skull.castShadow = true;
    headMesh.add(skull);
    const smile = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.08), this.matMouth);
    smile.position.set(0, -0.1, 0.31);
    headMesh.add(smile);

    this.leftEye = new THREE.Group();
    this.rightEye = new THREE.Group();
    for (const [side, eyeGrp] of [[-1, this.leftEye], [1, this.rightEye]]) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), this.matEyeWhite);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), this.matPupil);
      pupil.position.set(0, 0, 0.12);
      eyeGrp.add(orb, pupil);
      eyeGrp.position.set(side * 0.24, 0.24, 0.14);
      headMesh.add(eyeGrp);
    }
    this.hatGroup.position.set(0, 0.28, 0);
    headMesh.add(this.hatGroup);
    this.group.add(headMesh);
    this.meshes.head = headMesh;

    const makeLimb = (w, h, d, foot = false) => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.matSkin);
      m.castShadow = true;
      g.add(m);
      if (foot) {
        const flipper = new THREE.Mesh(new THREE.BoxGeometry(w * 1.3, 0.1, d * 1.7), this.matBelly);
        flipper.position.set(0, -h * 0.45, 0.1);
        g.add(flipper);
      }
      this.group.add(g);
      return g;
    };

    this.meshes.leftArm = makeLimb(0.18, 0.52, 0.18);
    this.meshes.rightArm = makeLimb(0.18, 0.52, 0.18);
    this.meshes.leftLeg = makeLimb(0.22, 0.56, 0.22, true);
    this.meshes.rightLeg = makeLimb(0.22, 0.56, 0.22, true);
  }

  applyCostume(costumeId) {
    const c = COSTUMES.find((x) => x.id === costumeId) || COSTUMES[0];
    this.currentCostume = c.id;
    this.matSkin.color.setHex(c.color);
    this.matBelly.color.setHex(c.belly);

    while (this.hatGroup.children.length) {
      this.hatGroup.remove(this.hatGroup.children[0]);
    }
    if (c.hat === 'crown') {
      const crown = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.2, 0.22, 6),
        new THREE.MeshLambertMaterial({ color: 0xfbc531 })
      );
      crown.position.y = 0.08;
      this.hatGroup.add(crown);
    } else if (c.hat === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.05, 10), new THREE.MeshLambertMaterial({ color: 0x1a1a1a }));
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10), new THREE.MeshLambertMaterial({ color: 0x1a1a1a }));
      top.position.y = 0.2;
      this.hatGroup.add(brim, top);
    } else if (c.hat === 'bobby') {
      const dome = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.38, 8), new THREE.MeshLambertMaterial({ color: 0x192a56 }));
      dome.position.y = 0.15;
      this.hatGroup.add(dome);
    } else if (c.hat === 'headband') {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.68), new THREE.MeshLambertMaterial({ color: 0xff4757 }));
      band.position.y = -0.1;
      this.hatGroup.add(band);
    } else if (c.hat === 'scarf') {
      const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.6), new THREE.MeshLambertMaterial({ color: 0xe84118 }));
      scarf.position.y = -0.35;
      this.hatGroup.add(scarf);
    }
  }

  spawn(pos = { x: 0, y: 2.5, z: 0 }, yaw = 0) {
    this.releaseGrab();
    this.inVehicle = null;
    this.parts = {};
    this.joints = [];
    this.yaw = yaw;
    this.koTimer = 0;
    this.sprintCharge = 0;
    this.lastVelY = 0;

    const R = this.physics.RAPIER;
    const world = this.physics.world;

    const makeBody = (x, y, z, hx, hy, hz, mass, group, linDamp = 0.4, angDamp = 0.9) => {
      const bd = R.RigidBodyDesc.dynamic()
        .setTranslation(x, y, z)
        .setLinearDamping(linDamp)
        .setAngularDamping(angDamp);
      const body = world.createRigidBody(bd);
      const cd = R.ColliderDesc.cuboid(hx, hy, hz)
        .setMass(mass)
        .setFriction(0.6)
        .setRestitution(0.15)
        .setCollisionGroups(group);
      world.createCollider(cd, body);
      return body;
    };

    const torso = makeBody(pos.x, pos.y, pos.z, 0.32, 0.35, 0.24, 6.0, GROUPS.FROG_TORSO, 0.35, 1.2);
    const head = makeBody(pos.x, pos.y + 0.62, pos.z, 0.36, 0.23, 0.3, 2.2, GROUPS.FROG_TORSO, 0.35, 1.5);
    const leftArm = makeBody(pos.x - 0.45, pos.y + 0.08, pos.z, 0.09, 0.25, 0.09, 0.8, GROUPS.FROG_LIMB, 0.45, 1.4);
    const rightArm = makeBody(pos.x + 0.45, pos.y + 0.08, pos.z, 0.09, 0.25, 0.09, 0.8, GROUPS.FROG_LIMB, 0.45, 1.4);
    const leftLeg = makeBody(pos.x - 0.2, pos.y - 0.62, pos.z, 0.11, 0.27, 0.11, 1.1, GROUPS.FROG_LIMB, 0.45, 1.4);
    const rightLeg = makeBody(pos.x + 0.2, pos.y - 0.62, pos.z, 0.11, 0.27, 0.11, 1.1, GROUPS.FROG_LIMB, 0.45, 1.4);

    const link = (b1, b2, a1, a2) => {
      const jd = R.JointData.spherical(a1, a2);
      const j = world.createImpulseJoint(jd, b1, b2, true);
      j.setContactsEnabled(false);
      this.joints.push(j);
      return j;
    };

    link(torso, head, { x: 0, y: 0.36, z: 0 }, { x: 0, y: -0.26, z: 0 });
    link(torso, leftArm, { x: -0.38, y: 0.24, z: 0 }, { x: 0, y: 0.24, z: 0 });
    link(torso, rightArm, { x: 0.38, y: 0.24, z: 0 }, { x: 0, y: 0.24, z: 0 });
    link(torso, leftLeg, { x: -0.18, y: -0.35, z: 0 }, { x: 0, y: 0.27, z: 0 });
    link(torso, rightLeg, { x: 0.18, y: -0.35, z: 0 }, { x: 0, y: 0.27, z: 0 });

    this.parts = { torso, head, leftArm, rightArm, leftLeg, rightLeg };
  }

  get torso() {
    return this.parts.torso;
  }

  getPosition(out = new THREE.Vector3()) {
    if (!this.parts.torso) return out.set(0, 2, 0);
    const t = this.parts.torso.translation();
    return out.set(t.x, t.y, t.z);
  }

  teleport(pos) {
    if (!this.parts.torso) return;
    const offsets = {
      torso: [0, 0, 0],
      head: [0, 0.62, 0],
      leftArm: [-0.45, 0.08, 0],
      rightArm: [0.45, 0.08, 0],
      leftLeg: [-0.2, -0.62, 0],
      rightLeg: [0.2, -0.62, 0],
    };
    for (const [key, off] of Object.entries(offsets)) {
      const b = this.parts[key];
      if (!b) continue;
      b.setTranslation({ x: pos.x + off[0], y: pos.y + off[1], z: pos.z + off[2] }, true);
      b.setLinvel({ x: 0, y: 0, z: 0 }, true);
      b.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
    this.koTimer = 0;
  }

  standUp() {
    if (!this.parts.torso) return;
    const t = this.parts.torso.translation();
    this.koTimer = 0;
    this.wiggleCount = 0;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);
    this.parts.torso.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }, true);
    this.parts.torso.setTranslation({ x: t.x, y: t.y + 0.55, z: t.z }, true);
    this.parts.torso.setLinvel({ x: 0, y: 4.5, z: 0 }, true);
    this.parts.torso.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.parts.head.setTranslation({ x: t.x, y: t.y + 1.15, z: t.z }, true);
    this.audio.playCroak(1.1);
  }

  releaseGrab() {
    if (this.grabJoint && this.physics.world) {
      try {
        this.physics.world.removeImpulseJoint(this.grabJoint, true);
      } catch {
        // already removed on zone change
      }
    }
    this.grabJoint = null;
    this.heldEntity = null;
  }

  _tryGrab() {
    if (this.heldEntity || !this.parts.torso) return;
    const p = this.getPosition();
    const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const targetPt = p.clone().addScaledVector(fwd, 0.85);

    let best = null;
    let bestDist = 2.4;
    for (const ent of this.physics.dynamicEntities) {
      if (!ent.alive || !ent.grabbable) continue;
      const ep = ent.body.translation();
      const d = Math.hypot(ep.x - targetPt.x, ep.y - targetPt.y, ep.z - targetPt.z);
      if (d < bestDist) {
        bestDist = d;
        best = ent;
      }
    }
    if (best) {
      best.body.wakeUp();
      const jd = this.physics.RAPIER.JointData.spring(
        0.12,
        130.0,
        14.0,
        { x: 0, y: 0.1, z: 0.72 },
        { x: 0, y: 0, z: 0 }
      );
      this.grabJoint = this.physics.world.createImpulseJoint(jd, this.parts.torso, best.body, true);
      this.grabJoint.setContactsEnabled(false);
      this.heldEntity = best;
      this.audio.playClick();
    }
  }

  throwHeld() {
    if (!this.heldEntity) return false;
    const ent = this.heldEntity;
    this.releaseGrab();
    if (ent.alive) {
      const fwd = new THREE.Vector3(Math.sin(this.yaw), 0.35, Math.cos(this.yaw)).normalize();
      ent.body.wakeUp();
      ent.body.applyImpulse({ x: fwd.x * 32, y: fwd.y * 32 + 6, z: fwd.z * 32 }, true);
      this.audio.playImpact(0.7);
    }
    return true;
  }

  doHit() {
    if (this.hitCooldown > 0 || !this.parts.torso) return;
    if (this.throwHeld()) return;
    this.hitCooldown = 0.28;

    const p = this.getPosition();
    const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const punchPos = p.clone().addScaledVector(fwd, 1.05);

    this.parts.leftArm.applyImpulse({ x: fwd.x * 6, y: 1.5, z: fwd.z * 6 }, true);
    this.parts.rightArm.applyImpulse({ x: fwd.x * 6, y: 1.5, z: fwd.z * 6 }, true);

    let hitSomething = false;
    for (const ent of this.physics.dynamicEntities) {
      if (!ent.alive) continue;
      const ep = ent.body.translation();
      const d = Math.hypot(ep.x - punchPos.x, ep.y - punchPos.y, ep.z - punchPos.z);
      if (d < 2.0 + ent.radius * 0.5) {
        ent.body.wakeUp();
        ent.body.applyImpulse({ x: fwd.x * 26, y: 8, z: fwd.z * 26 }, true);
        hitSomething = true;
        if (ent.type === 'barrel' && !ent.userData.exploded) {
          ent.userData.fuse = 0.08;
        }
        if (ent.type === 'breakable') {
          this.physics.breakBox(ent);
        }
      }
    }

    for (const npc of this.physics.npcRagdolls) {
      const np = npc.torso.translation();
      const d = Math.hypot(np.x - punchPos.x, np.y - punchPos.y, np.z - punchPos.z);
      if (d < 2.2) {
        npc.ragdollTimer = 2.6;
        npc.torso.wakeUp();
        npc.torso.applyImpulse({ x: fwd.x * 22, y: 9, z: fwd.z * 22 }, true);
        this.audio.playCroak(1.3);
        hitSomething = true;
      }
    }

    this.audio.playImpact(hitSomething ? 0.85 : 0.35);
    if (hitSomething) {
      this.particles.spawnBurst(punchPos, 0xffffff, 7, 3.5);
    }
  }

  _fartImpulse(isSuper = false, dirBoost = null) {
    const p = this.getPosition();
    const fwd = dirBoost || new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const t = this.parts.torso;
    t.wakeUp();
    if (isSuper) {
      t.setLinvel({
        x: fwd.x * 22,
        y: 19,
        z: fwd.z * 22,
      }, true);
      this.sprintCharge = 0;
      this.sprintEyesActive = false;
      this.audio.playFart(true);
      this.particles.spawnFart(p, true);
    } else {
      const v = t.linvel();
      t.setLinvel({
        x: v.x * 0.65 + fwd.x * 8.5,
        y: Math.max(v.y * 0.35, 0) + 10.5,
        z: v.z * 0.65 + fwd.z * 8.5,
      }, true);
      this.audio.playFart(false);
      this.particles.spawnFart(p, false);
    }
  }

  update(dt, input, cameraYaw) {
    if (!this.parts.torso) return;

    if (this.airFartCooldown > 0) this.airFartCooldown -= dt;
    if (this.hitCooldown > 0) this.hitCooldown -= dt;

    if (this.inVehicle) {
      const vpos = this.inVehicle.seatPos;
      this.teleport(vpos);
      if (input.consumePress('hit') || input.consumePress('jump')) {
        if (this.inVehicle.onFire) this.inVehicle.onFire(this);
      }
      this._syncMeshes();
      return;
    }

    const torso = this.parts.torso;
    const pos = this.getPosition();
    const vel = torso.linvel();

    const dvY = vel.y - this.lastVelY;
    if (dvY > 18 && this.lastVelY < -14) {
      this.koTimer = 1.65;
      this.audio.playImpact(1.0);
    }
    this.lastVelY = vel.y;

    if (this.koTimer > 0) {
      this.koTimer = Math.max(0, this.koTimer - dt);
    }

    const groundHit = this.physics.castRay(
      { x: pos.x, y: pos.y - 0.25, z: pos.z },
      { x: 0, y: -1, z: 0 },
      0.85,
      GROUPS.WORLD | GROUPS.PROP
    );
    this.grounded = !!groundHit;

    const wantGrab = input.held.grab;
    if (wantGrab) {
      if (!this.heldEntity) this._tryGrab();
      if (!this.heldEntity) {
        const fwd = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
        const wallHit = this.physics.castRay(
          { x: pos.x, y: pos.y + 0.1, z: pos.z },
          { x: fwd.x, y: 0, z: fwd.z },
          1.1,
          GROUPS.WORLD
        );
        if (wallHit) {
          torso.setLinvel({ x: vel.x * 0.5, y: Math.max(vel.y, 4.2), z: vel.z * 0.5 }, true);
          if (input.consumePress('jump')) {
            torso.setLinvel({ x: -fwd.x * 11, y: 12.5, z: -fwd.z * 11 }, true);
            this.yaw += Math.PI;
            this.audio.playBoing();
          }
        }
      }
    } else if (this.heldEntity) {
      this.releaseGrab();
    }

    const move = input.getMoveVector();
    const moveMag = Math.hypot(move.x, move.y);
    const sprinting = input.held.sprint && moveMag > 0.15 && this.koTimer <= 0;

    if (sprinting) {
      this.sprintCharge = Math.min(1, this.sprintCharge + dt * 0.58);
    } else {
      this.sprintCharge = Math.max(0, this.sprintCharge - dt * 0.9);
    }
    this.sprintEyesActive = this.sprintCharge >= 0.85;

    const eyeScale = this.sprintEyesActive
      ? 1.58 + Math.sin(performance.now() * 0.025) * 0.12
      : 1.0 + this.sprintCharge * 0.25;
    this.leftEye.scale.setScalar(eyeScale);
    this.rightEye.scale.setScalar(eyeScale);

    if (input.consumePress('stand')) {
      this.standUp();
    }

    if (input.consumePress('hit')) {
      this.doHit();
    }

    if (input.consumePress('jump')) {
      if (this.koTimer > 0) {
        this.wiggleCount++;
        torso.applyTorqueImpulse({ x: 0, y: (this.wiggleCount % 2 ? 1 : -1) * 9, z: 4 }, true);
        this.audio.playCroak(0.85);
        if (this.wiggleCount >= 3) {
          this.wiggleCount = 0;
          this.koTimer = 0;
          this._fartImpulse(false);
        }
      } else if (this.sprintEyesActive) {
        this._fartImpulse(true);
      } else if (this.grounded) {
        torso.setLinvel({ x: vel.x, y: 11.2, z: vel.z }, true);
        this.audio.playCroak(1.15);
      } else if (this.airFartCooldown <= 0) {
        this.airFartCooldown = 0.24;
        this._fartImpulse(false);
      }
    }

    if (this.koTimer <= 0) {
      if (moveMag > 0.08) {
        const camFwd = new THREE.Vector3(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
        const camRight = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
        const moveDir = new THREE.Vector3()
          .addScaledVector(camFwd, move.y)
          .addScaledVector(camRight, move.x)
          .normalize();

        const targetYaw = Math.atan2(moveDir.x, moveDir.z);
        let diff = targetYaw - this.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.yaw += diff * Math.min(1, dt * 11);

        const speed = sprinting ? 12.2 : 6.8;
        const accel = this.grounded ? 10.5 : 4.2;
        const curV = torso.linvel();
        torso.setLinvel({
          x: curV.x + (moveDir.x * speed - curV.x) * Math.min(1, accel * dt),
          y: curV.y,
          z: curV.z + (moveDir.z * speed - curV.z) * Math.min(1, accel * dt),
        }, true);

        this.walkPhase += dt * (sprinting ? 16 : 10);
        const swing = Math.sin(this.walkPhase) * (sprinting ? 3.4 : 2.1);
        this.parts.leftLeg.applyTorqueImpulse({ x: swing * 0.2, y: 0, z: 0 }, true);
        this.parts.rightLeg.applyTorqueImpulse({ x: -swing * 0.2, y: 0, z: 0 }, true);
      }

      const r = torso.rotation();
      const curQ = new THREE.Quaternion(r.x, r.y, r.z, r.w);
      const tilt = moveMag > 0.1 ? (sprinting ? 0.24 : 0.12) : 0;
      const targetQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, this.yaw, 0, 'YXZ'));
      const deltaQ = targetQ.multiply(curQ.clone().invert());
      if (deltaQ.w < 0) {
        deltaQ.x = -deltaQ.x;
        deltaQ.y = -deltaQ.y;
        deltaQ.z = -deltaQ.z;
        deltaQ.w = -deltaQ.w;
      }
      const kSpring = 18.0;
      const kDamp = 2.6;
      const av = torso.angvel();
      torso.applyTorqueImpulse({
        x: (deltaQ.x * kSpring - av.x * kDamp) * dt * 14,
        y: (deltaQ.y * kSpring - av.y * kDamp) * dt * 14,
        z: (deltaQ.z * kSpring - av.z * kDamp) * dt * 14,
      }, true);

      if (wantGrab) {
        const fwd = new THREE.Vector3(Math.sin(this.yaw), 0.35, Math.cos(this.yaw));
        this.parts.leftArm.applyImpulse({ x: fwd.x * 0.65, y: 0.45, z: fwd.z * 0.65 }, true);
        this.parts.rightArm.applyImpulse({ x: fwd.x * 0.65, y: 0.45, z: fwd.z * 0.65 }, true);
      }
    }

    this._syncMeshes();
  }

  _syncMeshes() {
    for (const [key, body] of Object.entries(this.parts)) {
      const m = this.meshes[key];
      if (!body || !m) continue;
      const t = body.translation();
      const r = body.rotation();
      m.position.set(t.x, t.y, t.z);
      m.quaternion.set(r.x, r.y, r.z, r.w);
    }
  }
}
