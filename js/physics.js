import RAPIER from 'rapier';
import * as THREE from 'three';
import { GROUPS, PHYSICS } from './config.js';

export class PhysicsWorld {
  constructor(scene, audio, particleSystem) {
    this.RAPIER = RAPIER;
    this.scene = scene;
    this.audio = audio;
    this.particles = particleSystem;
    this.world = null;

    this.dynamicEntities = [];
    this.staticColliders = [];
    this.toys = [];
    this.npcRagdolls = [];
    this.waterZones = [];
  }

  async init() {
    await RAPIER.init();
    this.world = new RAPIER.World({ x: 0.0, y: PHYSICS.GRAVITY, z: 0.0 });
  }

  clearZone() {
    if (this.world) {
      this.world.free();
    }
    this.world = new RAPIER.World({ x: 0.0, y: PHYSICS.GRAVITY, z: 0.0 });
    this.dynamicEntities = [];
    this.staticColliders = [];
    this.toys = [];
    this.npcRagdolls = [];
    this.waterZones = [];
  }

  addStaticBox(pos, halfExtents, rotY = 0, friction = 0.7, restitution = 0.05) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    const bodyDesc = RAPIER.RigidBodyDesc.fixed()
      .setTranslation(pos.x, pos.y, pos.z)
      .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w });
    const body = this.world.createRigidBody(bodyDesc);
    const colDesc = RAPIER.ColliderDesc.cuboid(halfExtents.x, halfExtents.y, halfExtents.z)
      .setFriction(friction)
      .setRestitution(restitution)
      .setCollisionGroups(GROUPS.WORLD);
    const collider = this.world.createCollider(colDesc, body);
    this.staticColliders.push(collider);
    return { body, collider };
  }

  addDynamicProp({
    mesh,
    shape = 'box',
    halfExtents = { x: 0.5, y: 0.5, z: 0.5 },
    radius = 0.5,
    pos = { x: 0, y: 2, z: 0 },
    mass = 8,
    restitution = 0.2,
    friction = 0.65,
    linearDamping = 0.25,
    angularDamping = 0.35,
    grabbable = true,
    type = 'prop',
    userData = {},
  }) {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(pos.x, pos.y, pos.z)
      .setLinearDamping(linearDamping)
      .setAngularDamping(angularDamping)
      .setCanSleep(true);
    const body = this.world.createRigidBody(bodyDesc);

    let colDesc;
    if (shape === 'sphere') {
      colDesc = RAPIER.ColliderDesc.ball(radius);
    } else if (shape === 'cylinder') {
      colDesc = RAPIER.ColliderDesc.cylinder(halfExtents.y, radius);
    } else {
      colDesc = RAPIER.ColliderDesc.cuboid(halfExtents.x, halfExtents.y, halfExtents.z);
    }
    colDesc
      .setMass(mass)
      .setRestitution(restitution)
      .setFriction(friction)
      .setCollisionGroups(GROUPS.PROP);

    const collider = this.world.createCollider(colDesc, body);
    const entity = {
      body,
      collider,
      mesh,
      type,
      grabbable,
      radius: Math.max(radius, halfExtents.x, halfExtents.y, halfExtents.z),
      userData,
      alive: true,
    };
    this.dynamicEntities.push(entity);
    return entity;
  }

  castRay(origin, dir, maxToi = 10, filterGroups = GROUPS.WORLD) {
    const ray = new RAPIER.Ray(origin, dir);
    const hit = this.world.castRay(ray, maxToi, true, undefined, filterGroups);
    if (!hit) return null;
    const p = ray.pointAt(hit.timeOfImpact);
    return {
      toi: hit.timeOfImpact,
      point: new THREE.Vector3(p.x, p.y, p.z),
      collider: hit.collider,
    };
  }

  applyExplosion(center, radius = 9.0, force = 34.0) {
    this.audio.playExplosion(true);
    this.particles.spawnExplosion(center);

    for (const ent of this.dynamicEntities) {
      if (!ent.alive) continue;
      const p = ent.body.translation();
      const dx = p.x - center.x;
      const dy = p.y - center.y + 0.5;
      const dz = p.z - center.z;
      const d = Math.hypot(dx, dy, dz);
      if (d < radius && d > 0.01) {
        const falloff = 1 - d / radius;
        const mag = force * falloff;
        ent.body.wakeUp();
        ent.body.applyImpulse({
          x: (dx / d) * mag,
          y: Math.max(0.35, dy / d) * mag * 1.15,
          z: (dz / d) * mag,
        }, true);
        if (ent.type === 'barrel' && !ent.userData.exploded && d < radius * 0.75) {
          ent.userData.fuse = 0.14;
        }
        if (ent.type === 'breakable' && d < radius * 0.85) {
          this.breakBox(ent);
        }
      }
    }

    for (const npc of this.npcRagdolls) {
      const p = npc.torso.translation();
      const dx = p.x - center.x;
      const dy = p.y - center.y + 0.6;
      const dz = p.z - center.z;
      const d = Math.hypot(dx, dy, dz);
      if (d < radius && d > 0.01) {
        const falloff = 1 - d / radius;
        npc.ragdollTimer = 3.2;
        npc.torso.wakeUp();
        npc.torso.applyImpulse({
          x: (dx / d) * force * 0.85 * falloff,
          y: force * 0.75 * falloff,
          z: (dz / d) * force * 0.85 * falloff,
        }, true);
      }
    }

    if (this.playerExplosionCb) {
      this.playerExplosionCb(center, radius, force);
    }
  }

  breakBox(ent) {
    if (!ent.alive) return;
    ent.alive = false;
    const p = ent.body.translation();
    this.particles.spawnBurst(new THREE.Vector3(p.x, p.y, p.z), 0x8bc34a, 14, 5);
    this.audio.playImpact(0.9);
    ent.mesh.visible = false;
    this.world.removeRigidBody(ent.body);
    if (ent.userData.onBreak) {
      ent.userData.onBreak(new THREE.Vector3(p.x, p.y, p.z));
    }
  }

  step(dt, playerPos, activeRadius = 60, substeps = 1, frog = null) {
    const subDt = dt / substeps;
    for (let i = 0; i < substeps; i++) {
      this.world.timestep = subDt;
      this.world.step();
    }

    for (const toy of this.toys) {
      if (toy.kind === 'balloon' && toy.entity && toy.entity.alive) {
        const b = toy.entity.body;
        const t = b.translation();
        if (t.y < toy.maxHeight) {
          b.applyImpulse({ x: 0, y: 0.36, z: 0 }, true);
        }
      } else if (toy.kind === 'fan') {
        const dHoriz = Math.hypot(playerPos.x - toy.pos.x, playerPos.z - toy.pos.z);
        if (dHoriz < toy.radius && playerPos.y > toy.pos.y - 0.5 && playerPos.y < toy.pos.y + toy.height) {
          if (frog) {
            frog.torso.wakeUp();
            frog.torso.applyImpulse({ x: 0, y: toy.strength * dt, z: 0 }, true);
          }
        }
        if (toy.bladeMesh) toy.bladeMesh.rotation.y += dt * 14;
      } else if (toy.kind === 'trampoline' || toy.kind === 'jumppad') {
        const dHoriz = Math.hypot(playerPos.x - toy.pos.x, playerPos.z - toy.pos.z);
        const dy = playerPos.y - toy.pos.y;
        if (dHoriz < toy.radius && dy > 0.1 && dy < 1.35 && frog) {
          const vel = frog.torso.linvel();
          if (vel.y < 6) {
            frog.torso.setLinvel({ x: vel.x * 1.08, y: toy.bounceVel, z: vel.z * 1.08 }, true);
            this.audio.playBoing();
            this.particles.spawnBurst(toy.pos, toy.kind === 'trampoline' ? 0xfbc531 : 0x00d2d3, 10, 4);
          }
        }
      } else if (toy.kind === 'barrel' && toy.entity && toy.entity.alive) {
        if (toy.entity.userData.fuse > 0) {
          toy.entity.userData.fuse -= dt;
          if (toy.entity.userData.fuse <= 0 && !toy.entity.userData.exploded) {
            toy.entity.userData.exploded = true;
            const p = toy.entity.body.translation();
            toy.entity.alive = false;
            toy.entity.mesh.visible = false;
            this.world.removeRigidBody(toy.entity.body);
            this.applyExplosion(new THREE.Vector3(p.x, p.y, p.z), 10, 36);
          }
        }
      }
    }

    if (frog) {
      let inWater = false;
      for (const wz of this.waterZones) {
        if (
          Math.abs(playerPos.x - wz.pos.x) < wz.half.x &&
          Math.abs(playerPos.z - wz.pos.z) < wz.half.z &&
          playerPos.y < wz.pos.y + wz.half.y &&
          playerPos.y > wz.pos.y - wz.half.y
        ) {
          inWater = true;
          frog.torso.applyImpulse({ x: 0, y: 1.55, z: 0 }, true);
          const v = frog.torso.linvel();
          frog.torso.setLinvel({ x: v.x * 0.94, y: v.y * 0.9, z: v.z * 0.94 }, true);
          if (!frog.wasInWater) this.audio.playSplash();
        }
      }
      frog.wasInWater = inWater;
    }

    for (const ent of this.dynamicEntities) {
      if (!ent.alive) continue;
      const t = ent.body.translation();
      const distSq =
        (t.x - playerPos.x) * (t.x - playerPos.x) +
        (t.z - playerPos.z) * (t.z - playerPos.z);

      if (distSq > activeRadius * activeRadius && !ent.body.isSleeping()) {
        ent.body.sleep();
      }
      const r = ent.body.rotation();
      ent.mesh.position.set(t.x, t.y, t.z);
      ent.mesh.quaternion.set(r.x, r.y, r.z, r.w);
    }
  }
}
