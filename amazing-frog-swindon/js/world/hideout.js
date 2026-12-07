import * as THREE from 'three';

export function buildHideoutZone(wm, zoneId) {
  if (zoneId === 'costume_room') return _buildCostumeRoom(wm);
  if (zoneId === 'narnia') return _buildNarnia(wm);
  if (zoneId === 'backyard') return _buildBackyard(wm);
  return _buildMainHideout(wm);
}

function _buildMainHideout(wm) {
  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 26, y: 1, z: 22 }, 0x3b352d);
  wm.addStaticBox({ x: 0, y: 9.5, z: 0 }, { x: 26, y: 0.6, z: 22 }, 0x222621);
  wm.addStaticBox({ x: 0, y: 4.5, z: -11 }, { x: 26, y: 9, z: 1 }, 0x5c3d2e);
  wm.addStaticBox({ x: 0, y: 4.5, z: 11 }, { x: 26, y: 9, z: 1 }, 0x5c3d2e);
  wm.addStaticBox({ x: -13, y: 4.5, z: 0 }, { x: 1, y: 9, z: 22 }, 0x4f3528);
  wm.addStaticBox({ x: 13, y: 4.5, z: 0 }, { x: 1, y: 9, z: 22 }, 0x4f3528);

  // Iconic Sofa (Spawn)
  wm.addStaticBox({ x: -2, y: 0.45, z: -6.5 }, { x: 4.4, y: 0.9, z: 1.8 }, 0xc0392b);
  wm.addStaticBox({ x: -2, y: 1.25, z: -7.2 }, { x: 4.4, y: 1.2, z: 0.45 }, 0xa93226);
  wm.addSign({ x: -2, y: 3.1, z: -10.3 }, { x: 4.6, y: 1.4, z: 0.1 }, 0, 'AMAZING FROG?', '#1d6b18', '#ffffff', 'SECRET HIDEOUT');

  // Porta-Potty next to the couch -> Costume Room
  wm.addStaticBox({ x: -7.2, y: 1.6, z: -7.2 }, { x: 1.5, y: 3.2, z: 1.5 }, 0x0097e6);
  wm.addSign({ x: -7.2, y: 2.3, z: -6.4 }, { x: 1.3, y: 0.7, z: 0.08 }, 0, 'COSTUMES', '#005588', '#ffffff');
  wm.addInteractable({ x: -7.2, y: 0.05, z: -5.4 }, 2.3, 'Enter Porta-Potty (Costume Room)', () => {
    wm.audio.playSplash();
    wm.loadZone('costume_room');
  });

  // Door leading out to Swindon
  wm.addStaticBox({ x: 0, y: 2.1, z: 10.3 }, { x: 2.6, y: 4.2, z: 0.4 }, 0x4cd137, { emissive: 0x0c3308 });
  wm.addSign({ x: 0, y: 3.2, z: 10.0 }, { x: 2.8, y: 0.9, z: 0.1 }, 0, 'EXIT TO SWINDON', '#1e8449', '#ffffff', 'PRESS USE / F');
  wm.addInteractable({ x: 0, y: 0.05, z: 9.0 }, 2.6, 'Exit to Swindon, UK', () => {
    wm.loadZone('swindon', { x: 0, y: 2.5, z: 20 });
  });

  // Garage Door -> Backyard
  wm.addStaticBox({ x: 12.2, y: 2.3, z: 0 }, { x: 0.4, y: 4.6, z: 5.5 }, 0x7f8fa6);
  wm.addSign({ x: 11.9, y: 3.8, z: 0 }, { x: 3.6, y: 0.9, z: 0.1 }, -Math.PI / 2, 'BACKYARD GARAGE', '#2f3640', '#fbc531');
  wm.addInteractable({ x: 10.7, y: 0.05, z: 0 }, 2.8, 'Open Garage Door (Backyard)', () => {
    wm.loadZone('backyard');
  });

  // Truck with a Cannon on the back
  wm.addStaticBox({ x: 7.2, y: 0.85, z: -5.5 }, { x: 2.4, y: 1.4, z: 4.4 }, 0x2e86de);
  wm.addStaticBox({ x: 7.2, y: 2.0, z: -6.9 }, { x: 2.2, y: 1.2, z: 1.6 }, 0x54a0ff);
  wm.addCannon({ x: 7.2, y: 1.6, z: -4.2 }, Math.PI, 'Truck Cannon');

  // Delivery boxes: breakable green box containing Lawnmower Die-Cast
  wm.addSign({ x: -8.5, y: 2.2, z: 4.2 }, { x: 2.8, y: 0.8, z: 0.1 }, Math.PI / 4, 'DELIVERY BOXES', '#27ae60', '#ffffff', 'SMASH GREEN BOX!');
  wm.addBreakableBox({ x: -8.5, y: 0.8, z: 2.2 }, 0x4cd137, () => {
    if (wm.saveManager.unlockCollectable('lawnmower', 'keyItems')) {
      wm.audio.playChime(740);
      wm.ui.notify('🚜 Found Lawnmower Die-Cast in the green delivery box!');
    } else {
      wm.ui.notify('🚜 Lawnmower Die-Cast already collected!');
    }
  });
  wm.addProp('crate', { x: -9.8, y: 0.8, z: 3.2 });
  wm.addProp('chair', { x: 2.5, y: 0.8, z: -3.5 });
  wm.addProp('fridge', { x: -10.8, y: 1.2, z: -2.0 });
  wm.addBalloon({ x: -4.5, y: 2.5, z: -2.0 }, 0xff6b81);
  wm.addBalloon({ x: 4.5, y: 2.5, z: 2.0 }, 0x48dbfb);

  // Piggy Bank & ATM (unlocked via Bank of Swindon milestones)
  const bankUnlocked = wm.saveManager.data.unlocks.bankATM;
  wm.addStaticBox({ x: 8.5, y: 0.9, z: 6.5 }, { x: 1.2, y: 1.8, z: 1.0 }, bankUnlocked ? 0x2ecc71 : 0x485460);
  wm.addStaticBox({ x: 6.2, y: 0.65, z: 7.2 }, { x: 1.0, y: 1.0, z: 1.2 }, bankUnlocked ? 0xf78fb3 : 0x485460);
  wm.addSign(
    { x: 7.4, y: 2.3, z: 7.5 },
    { x: 3.2, y: 0.8, z: 0.1 },
    Math.PI,
    bankUnlocked ? 'ATM & PIGGY BANK' : 'BANK REWARD LOCKED',
    '#222f3e',
    bankUnlocked ? '#feca57' : '#c8d6e5',
    bankUnlocked ? `£${wm.saveManager.data.bankBalance}` : 'Deposit in Swindon Bank'
  );
  wm.addInteractable({ x: 7.4, y: 0.05, z: 5.5 }, 2.4, bankUnlocked ? 'Check Piggy Bank & ATM' : 'Inspect Locked Bank Corner', () => {
    if (wm.saveManager.data.unlocks.bankATM) {
      wm.ui.notify(`🐷 Piggy Bank & ATM active! Bank Balance: £${wm.saveManager.data.bankBalance}`);
    } else {
      wm.ui.notify('🔒 Deposit £100+ at the Bank of Swindon to unlock your Hideout Piggy Bank & ATM!');
    }
  });

  return { spawnPos: { x: -2, y: 2.1, z: -3.5 }, spawnYaw: 0 };
}

function _buildCostumeRoom(wm) {
  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 18, y: 1, z: 16 }, 0x2f3640);
  wm.addStaticBox({ x: 0, y: 7.5, z: 0 }, { x: 18, y: 0.5, z: 16 }, 0x1e272e);
  wm.addStaticBox({ x: 0, y: 3.5, z: -8 }, { x: 18, y: 7, z: 1 }, 0x353b48);
  wm.addStaticBox({ x: 0, y: 3.5, z: 8 }, { x: 18, y: 7, z: 1 }, 0x353b48);
  wm.addStaticBox({ x: -9, y: 3.5, z: 0 }, { x: 1, y: 7, z: 16 }, 0x353b48);
  wm.addStaticBox({ x: 9, y: 3.5, z: 0 }, { x: 1, y: 7, z: 16 }, 0x353b48);

  // Blue Porta-Potty: Customise accessories/costume
  wm.addStaticBox({ x: -4.5, y: 1.6, z: -5.5 }, { x: 1.6, y: 3.2, z: 1.6 }, 0x0984e3);
  wm.addSign({ x: -4.5, y: 3.6, z: -5.5 }, { x: 2.6, y: 0.8, z: 0.1 }, 0, 'BLUE POTTY', '#0984e3', '#ffffff', 'CUSTOMISE');
  wm.addInteractable({ x: -4.5, y: 0.05, z: -3.7 }, 2.3, 'Use Blue Porta-Potty (Customise)', () => {
    wm.ui.openCostumeModal(wm.saveManager, wm.frog, 'customise');
  });

  // Brown Porta-Potty: Unlocked costumes found around the map
  wm.addStaticBox({ x: 0, y: 1.6, z: -5.5 }, { x: 1.6, y: 3.2, z: 1.6 }, 0x795548);
  wm.addSign({ x: 0, y: 3.6, z: -5.5 }, { x: 2.6, y: 0.8, z: 0.1 }, 0, 'BROWN POTTY', '#5d4037', '#ffffff', 'MAP UNLOCKS');
  wm.addInteractable({ x: 0, y: 0.05, z: -3.7 }, 2.3, 'Use Brown Porta-Potty (Unlocked Costumes)', () => {
    wm.ui.openCostumeModal(wm.saveManager, wm.frog, 'unlocks');
  });

  // Closet -> Narnia
  wm.addStaticBox({ x: 5.5, y: 1.9, z: -5.5 }, { x: 2.4, y: 3.8, z: 1.6 }, 0x8d5524);
  wm.addSign({ x: 5.5, y: 4.1, z: -5.5 }, { x: 2.6, y: 0.8, z: 0.1 }, 0, 'MYSTERY CLOSET', '#5d3a1a', '#a8e6ff', 'ENTER NARNIA');
  wm.addInteractable({ x: 5.5, y: 0.05, z: -3.7 }, 2.4, 'Step Inside Closet (Narnia)', () => {
    wm.loadZone('narnia');
  });

  // Return Porta-Potty -> Hideout
  wm.addStaticBox({ x: 0, y: 1.6, z: 6.2 }, { x: 1.6, y: 3.2, z: 1.6 }, 0x00a8ff);
  wm.addSign({ x: 0, y: 3.6, z: 5.3 }, { x: 2.6, y: 0.8, z: 0.1 }, Math.PI, 'BACK TO HIDEOUT', '#192a56', '#ffffff');
  wm.addInteractable({ x: 0, y: 0.05, z: 4.2 }, 2.4, 'Return to Hideout', () => {
    wm.loadZone('hideout');
  });

  return { spawnPos: { x: 0, y: 2.0, z: 1.5 }, spawnYaw: Math.PI };
}

function _buildNarnia(wm) {
  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 64, y: 1, z: 64 }, 0xeef7ff);

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const r = 20 + (i % 3) * 4;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    wm.addStaticBox({ x: tx, y: 1.5, z: tz }, { x: 0.6, y: 3, z: 0.6 }, 0x5c3d2e, { noCollider: true });
    wm.addStaticBox({ x: tx, y: 4.0, z: tz }, { x: 2.8, y: 2.2, z: 2.8 }, 0x205c3b, { noCollider: true });
    wm.addStaticBox({ x: tx, y: 5.8, z: tz }, { x: 1.8, y: 1.6, z: 1.8 }, 0xdff4ff, { noCollider: true });
  }

  // Permanent Green/Purple Aurora Borealis
  const auroraColors = [0x00ff9d, 0x9b59b6, 0x2ecc71, 0xbe2edd];
  for (let i = 0; i < 4; i++) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(52, 14),
      new THREE.MeshBasicMaterial({
        color: auroraColors[i],
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set((i - 1.5) * 14, 24 + i * 2, -26 - i * 4);
    mesh.rotation.y = (i - 1.5) * 0.22;
    mesh.userData.phase = i * 1.3;
    wm.zoneGroup.add(mesh);
    wm.auroraMeshes.push(mesh);
  }

  // Lamp Post
  wm.addStaticBox({ x: -3.5, y: 2.2, z: -2 }, { x: 0.28, y: 4.4, z: 0.28 }, 0x1e272e);
  wm.addStaticBox({ x: -3.5, y: 4.6, z: -2 }, { x: 0.7, y: 0.7, z: 0.7 }, 0xffeaa7, { emissive: 0xffd32a });

  // Basketball
  wm.addProp('ball', { x: 2.5, y: 1.2, z: -2.0 });

  // Blue TARDIS
  wm.addStaticBox({ x: 0, y: 2.1, z: -12 }, { x: 2.1, y: 4.2, z: 2.1 }, 0x09529d);
  wm.addStaticBox({ x: 0, y: 4.45, z: -12 }, { x: 0.4, y: 0.5, z: 0.4 }, 0xffffff, { emissive: 0x74b9ff });
  wm.addSign({ x: 0, y: 3.7, z: -10.9 }, { x: 2.0, y: 0.5, z: 0.08 }, 0, 'POLICE BOX', '#052b54', '#ffffff');
  wm.addInteractable({ x: 0, y: 0.05, z: -9.6 }, 2.6, 'Enter the TARDIS', () => {
    wm.audio.playChime(880);
    const unlockedSkin = wm.saveManager.unlockCostume('narnia_frost');
    const unlockedTrophy = wm.saveManager.unlockCollectable('tardis_pass', 'trophies');
    if (unlockedSkin || unlockedTrophy) {
      wm.ui.notify('🌀 Wibbly Wobbly! Unlocked Narnia Frost Costume & TARDIS Trophy!');
    } else {
      wm.ui.notify('🌀 It\'s bigger on the inside! (Narnia Frost & Trophy already unlocked)');
    }
  });

  // Closet back to Costume Room
  wm.addStaticBox({ x: 0, y: 1.9, z: 12 }, { x: 2.4, y: 3.8, z: 1.2 }, 0x8d5524);
  wm.addInteractable({ x: 0, y: 0.05, z: 10.4 }, 2.5, 'Return Through Closet', () => {
    wm.loadZone('costume_room');
  });

  return { spawnPos: { x: 0, y: 2.0, z: 6.5 }, spawnYaw: Math.PI };
}

function _buildBackyard(wm) {
  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 36, y: 1, z: 32 }, 0x4b8b3b);
  wm.addStaticBox({ x: 0, y: 1.5, z: -16 }, { x: 36, y: 3, z: 0.6 }, 0x6d4c41);
  wm.addStaticBox({ x: -18, y: 1.5, z: 0 }, { x: 0.6, y: 3, z: 32 }, 0x6d4c41);
  wm.addStaticBox({ x: 18, y: 1.5, z: 0 }, { x: 0.6, y: 3, z: 32 }, 0x6d4c41);
  wm.addStaticBox({ x: 0, y: 1.5, z: 16 }, { x: 36, y: 3, z: 0.6 }, 0x6d4c41);

  // Rocket to the Moon
  wm.addStaticBox({ x: 0, y: 0.3, z: -6 }, { x: 6, y: 0.6, z: 6 }, 0x57606f);
  wm.addStaticBox({ x: 0, y: 4.5, z: -6 }, { x: 2.2, y: 8.0, z: 2.2 }, 0xf5f6fa);
  wm.addStaticBox({ x: 0, y: 9.2, z: -6 }, { x: 1.4, y: 1.8, z: 1.4 }, 0xe84118);
  wm.addSign({ x: 0, y: 3.2, z: -4.7 }, { x: 2.4, y: 0.8, z: 0.08 }, 0, 'MOON ROCKET', '#1e272e', '#fbc531', 'LOCKED');
  wm.addInteractable({ x: 0, y: 0.05, z: -2.5 }, 2.8, 'Inspect Moon Rocket', () => {
    wm.ui.notify('🚀 Moon Rocket locked! Collect rocket parts & fuel in Prompt 3 to fly to the Moon!');
  });

  // Jetpack Spot
  wm.addStaticBox({ x: -9, y: 1.2, z: -5 }, { x: 2.4, y: 2.4, z: 1.2 }, 0x353b48);
  wm.addSign({ x: -9, y: 2.8, z: -4.3 }, { x: 2.4, y: 0.8, z: 0.08 }, 0, 'JETPACK RACK', '#2f3640', '#00d2d3', '0 COLLECTED');
  wm.addInteractable({ x: -9, y: 0.05, z: -3.2 }, 2.3, 'Check Jetpack Rack', () => {
    wm.ui.notify('🎒 Jetpack spot ready! Collected jetpacks can be equipped here.');
  });

  wm.addTrampoline({ x: 8, y: 0, z: -4 }, 2.0, 23);
  wm.addBalloon({ x: 6, y: 2.5, z: 3 }, 0xfeca57);

  wm.addStaticBox({ x: 0, y: 2.3, z: 15.2 }, { x: 5.5, y: 4.6, z: 0.6 }, 0x7f8fa6);
  wm.addSign({ x: 0, y: 3.8, z: 14.8 }, { x: 3.4, y: 0.8, z: 0.1 }, Math.PI, 'TO HIDEOUT', '#2f3640', '#ffffff');
  wm.addInteractable({ x: 0, y: 0.05, z: 13.5 }, 2.8, 'Back Inside Hideout', () => {
    wm.loadZone('hideout');
  });

  return { spawnPos: { x: 0, y: 2.0, z: 9.5 }, spawnYaw: Math.PI };
}
