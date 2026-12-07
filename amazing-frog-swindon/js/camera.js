import * as THREE from 'three';
import { GROUPS } from './config.js';

export class CameraController {
  constructor(camera, physics) {
    this.camera = camera;
    this.physics = physics;
    this.mode = 'easy';
    this.yaw = Math.PI;
    this.pitch = 0.28;
    this.target = new THREE.Vector3(0, 2, 0);
    this.currentPos = new THREE.Vector3(0, 5, 8);
    this.orbitCooldown = 0;
  }

  setMode(mode) {
    this.mode = mode;
  }

  cycleMode() {
    const order = ['easy', 'handheld', 'vehicle'];
    const idx = (order.indexOf(this.mode) + 1) % order.length;
    this.mode = order[idx];
    return this.mode;
  }

  snapBehind(frog) {
    const p = frog.getPosition();
    this.yaw = frog.yaw + Math.PI;
    this.pitch = 0.26;
    this.target.copy(p).add(new THREE.Vector3(0, 0.7, 0));
    this.currentPos.set(
      p.x + Math.sin(this.yaw) * 6.5,
      p.y + 3.2,
      p.z + Math.cos(this.yaw) * 6.5
    );
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.target);
  }

  update(dt, frog, input) {
    const { dx, dy } = input.consumeLookDelta();
    if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
      this.yaw -= dx * 0.0065;
      this.pitch = Math.max(-0.25, Math.min(1.18, this.pitch + dy * 0.0055));
      this.orbitCooldown = 1.4;
    } else if (this.orbitCooldown > 0) {
      this.orbitCooldown -= dt;
    }

    const frogPos = frog.getPosition();
    const move = input.getMoveVector();
    const movingForward = Math.hypot(move.x, move.y) > 0.2;

    if ((this.mode === 'easy' || this.mode === 'vehicle') && movingForward && this.orbitCooldown <= 0 && move.y > -0.2) {
      const desiredYaw = frog.yaw + Math.PI;
      let diff = desiredYaw - this.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.yaw += diff * Math.min(1, dt * 1.4);
    }

    let dist = 6.8;
    let heightOff = 0.85;
    let targetFov = 62;

    if (this.mode === 'handheld') {
      dist = 3.4;
      heightOff = 0.65;
      targetFov = 54;
    } else if (this.mode === 'vehicle' || frog.inVehicle) {
      dist = 9.2;
      heightOff = 1.4;
      targetFov = 68;
    }

    if (Math.abs(this.camera.fov - targetFov) > 0.2) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
      this.camera.updateProjectionMatrix();
    }

    const desiredTarget = new THREE.Vector3(frogPos.x, frogPos.y + heightOff, frogPos.z);
    if (this.mode === 'handheld') {
      const t = performance.now() * 0.003;
      desiredTarget.x += Math.sin(t * 1.7) * 0.06;
      desiredTarget.y += Math.cos(t * 2.3) * 0.05;
    }

    this.target.lerp(desiredTarget, Math.min(1, dt * 12));

    const horiz = Math.cos(this.pitch) * dist;
    const vert = Math.sin(this.pitch) * dist;
    const desiredCamPos = new THREE.Vector3(
      this.target.x + Math.sin(this.yaw) * horiz,
      this.target.y + vert + 0.4,
      this.target.z + Math.cos(this.yaw) * horiz
    );

    const rayVec = desiredCamPos.clone().sub(this.target);
    const rayLen = rayVec.length();
    if (rayLen > 0.2 && this.physics.world) {
      const dir = rayVec.clone().divideScalar(rayLen);
      const hit = this.physics.castRay(this.target, dir, rayLen, GROUPS.WORLD);
      if (hit && hit.toi > 0.4) {
        desiredCamPos.copy(this.target).addScaledVector(dir, Math.max(0.8, hit.toi - 0.35));
      }
    }

    this.currentPos.lerp(desiredCamPos, Math.min(1, dt * 14));
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.target);
  }
}
