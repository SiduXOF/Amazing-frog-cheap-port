import * as THREE from 'three';

export function buildSwindonZone(wm) {
  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 200, y: 1, z: 200 }, 0x4b7740);

  // Roads with UK traffic lanes
  const roadMat = 0x2f3542;
  wm.addStaticBox({ x: 0, y: 0.02, z: 0 }, { x: 14, y: 0.06, z: 180 }, roadMat, { noCollider: true });
  wm.addStaticBox({ x: 0, y: 0.02, z: 0 }, { x: 180, y: 0.06, z: 14 }, roadMat, { noCollider: true });
  wm.addStaticBox({ x: 0, y: 0.02, z: -48 }, { x: 140, y: 0.06, z: 10 }, roadMat, { noCollider: true });
  wm.addStaticBox({ x: 0, y: 0.02, z: 42 }, { x: 140, y: 0.06, z: 10 }, roadMat, { noCollider: true });

  _buildInstancedDecor(wm);

  // 1. Hideout Entrance Plaza + Fayju Office Building (next to spawn)
  wm.addStaticBox({ x: 0, y: 2.0, z: 26 }, { x: 6, y: 4, z: 4 }, 0x3b352d);
  wm.addSign({ x: 0, y: 3.1, z: 23.9 }, { x: 3.6, y: 1.0, z: 0.1 }, Math.PI, 'HIDEOUT ENTRY', '#1d6b18', '#ffffff');
  wm.addInteractable({ x: 0, y: 0.05, z: 22.8 }, 2.6, 'Enter The Hideout', () => {
    wm.loadZone('hideout');
  });

  wm.addStaticBox({ x: 13, y: 4.5, z: 26 }, { x: 9, y: 9, z: 8 }, 0xd1ccc0);
  wm.addSign({ x: 13, y: 6.5, z: 21.9 }, { x: 6.5, y: 1.6, z: 0.1 }, Math.PI, 'FAYJU HQ', '#1e272e', '#4cd137', 'MAKERS OF AMAZING FROG?');
  wm.addTrampoline({ x: 13, y: 9.0, z: 26 }, 2.1, 24);

  // 2. Frog Court
  wm.addStaticBox({ x: -24, y: 4.5, z: 22 }, { x: 12, y: 9, z: 12 }, 0xdcdde1);
  wm.addSign({ x: -24, y: 6.2, z: 15.9 }, { x: 6.2, y: 1.5, z: 0.1 }, Math.PI, 'FROG COURT', '#574b90', '#fbc531', 'JAIL & TROPHIES');
  wm.addInteractable({ x: -24, y: 0.05, z: 14.8 }, 2.7, 'Enter Frog Court', () => {
    wm.loadZone('court');
  });

  // 3. Swindon Town Planning Office
  wm.addStaticBox({ x: 26, y: 4.0, z: 18 }, { x: 11, y: 8, z: 10 }, 0x84817a);
  wm.addSign({ x: 26, y: 5.5, z: 12.9 }, { x: 6.8, y: 1.5, z: 0.1 }, Math.PI, 'TOWN PLANNING', '#227093', '#ffffff', 'CHANGELOG INSIDE');
  wm.addInteractable({ x: 26, y: 0.05, z: 11.8 }, 2.7, 'Enter Town Planning Office', () => {
    wm.loadZone('planning');
  });

  // 4. FArt Gallery
  wm.addStaticBox({ x: -28, y: 4.5, z: -18 }, { x: 13, y: 9, z: 12 }, 0x227093);
  wm.addSign({ x: -28, y: 6.2, z: -11.9 }, { x: 6.4, y: 1.5, z: 0.1 }, Math.PI, 'FART GALLERY', '#0c2461', '#74b9ff', 'SHARK TANK INSIDE');
  wm.addInteractable({ x: -28, y: 0.05, z: -10.8 }, 2.7, 'Enter FArt Gallery', () => {
    wm.loadZone('gallery');
  });

  // 5. The Fart Gym
  wm.addStaticBox({ x: 28, y: 4.5, z: -18 }, { x: 13, y: 9, z: 12 }, 0x40407a);
  wm.addSign({ x: 28, y: 6.2, z: -11.9 }, { x: 6.4, y: 1.5, z: 0.1 }, Math.PI, 'THE FART GYM', '#b33939', '#ffffff', 'POOL & fSPORT');
  wm.addInteractable({ x: 28, y: 0.05, z: -10.8 }, 2.7, 'Enter The Fart Gym', () => {
    wm.loadZone('gym');
  });

  // 6. Frog Milk Coffee Co.
  wm.addStaticBox({ x: 24, y: 3.5, z: -36 }, { x: 9, y: 7, z: 8 }, 0x6f4e37);
  wm.addSign({ x: 24, y: 5.2, z: -31.9 }, { x: 6.4, y: 1.4, z: 0.1 }, Math.PI, 'FROG MILK COFFEE', '#3d2516', '#f7d794', 'FRESH ESPRESSO');
  wm.addInteractable({ x: 24, y: 0.05, z: -30.8 }, 2.6, 'Enter Frog Milk Coffee Co.', () => {
    wm.loadZone('coffee');
  });

  // 7. Frozies Swindon Hotel
  wm.addStaticBox({ x: -26, y: 6.0, z: -38 }, { x: 11, y: 12, z: 10 }, 0xc44569);
  wm.addStaticBox({ x: -26, y: 14.0, z: -38 }, { x: 8, y: 4, z: 7 }, 0xf78fb3);
  wm.addStaticBox({ x: -20, y: 3.5, z: -38 }, { x: 3, y: 0.8, z: 4 }, 0x57606f);
  wm.addStaticBox({ x: -20, y: 7.5, z: -38 }, { x: 3, y: 0.8, z: 4 }, 0x57606f);
  wm.addSign({ x: -26, y: 8.5, z: -32.9 }, { x: 6.8, y: 1.4, z: 0.1 }, Math.PI, 'FROZIES HOTEL', '#833471', '#ffffff', 'CLIMBABLE ROOF');
  wm.addTrampoline({ x: -26, y: 16.0, z: -38 }, 2.2, 26);

  // 8. Bank of Swindon
  wm.addStaticBox({ x: 46, y: 4.5, z: 6 }, { x: 10, y: 9, z: 10 }, 0x2ecc71);
  wm.addSign({ x: 40.9, y: 5.5, z: 6 }, { x: 6.2, y: 1.5, z: 0.1 }, -Math.PI / 2, 'BANK OF SWINDON', '#145a32', '#f1c40f', 'LOYALTY GIFTS');
  wm.addInteractable({ x: 39.6, y: 0.05, z: 6 }, 2.8, 'Use Bank of Swindon', () => {
    wm.ui.openBankModal(wm.saveManager, wm.audio);
  });

  // 9. Police Station with Porta-Potty on top
  wm.addStaticBox({ x: -46, y: 4.5, z: 6 }, { x: 10, y: 9, z: 10 }, 0x273c75);
  wm.addStaticBox({ x: -46, y: 10.6, z: 6 }, { x: 1.6, y: 3.2, z: 1.6 }, 0x00a8ff);
  wm.addTrampoline({ x: -39.5, y: 0, z: 6 }, 1.8, 22);
  wm.addSign({ x: -40.9, y: 5.8, z: 6 }, { x: 6.2, y: 1.4, z: 0.1 }, Math.PI / 2, 'SWINDON POLICE', '#192a56', '#74b9ff', 'POTTY ON ROOF');
  wm.addInteractable({ x: -46, y: 9.05, z: 7.5 }, 2.6, 'Check Rooftop Porta-Potty', () => {
    if (wm.saveManager.unlockCostume('police')) {
      wm.audio.playChime(780);
      wm.ui.notify('👮 Unlocked Swindon Bobby Costume from the Police Station roof!');
    } else {
      wm.ui.notify('👮 Swindon Bobby Costume already unlocked! Equip in Costume Room.');
    }
  });

  // 10. Tallest Building in Far North-West + Green Gun Button on roof
  wm.addStaticBox({ x: -62, y: 14, z: -64 }, { x: 14, y: 28, z: 14 }, 0x353b48);
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    wm.addStaticBox({ x: -62 + side * 8.2, y: 4 + i * 4.2, z: -56.5 }, { x: 3.6, y: 0.7, z: 2.8 }, 0x718093);
  }
  wm.addTrampoline({ x: -53, y: 0, z: -64 }, 2.2, 29);
  wm.addFan({ x: -62, y: 0, z: -53 }, 28, 62);
  const gunUnlocked = wm.saveManager.data.unlocks.gunButton;
  wm.addStaticBox({ x: -62, y: 28.5, z: -64 }, { x: 4.5, y: 1.0, z: 4.5 }, gunUnlocked ? 0x2ecc71 : 0x4cd137, { emissive: 0x1b5e20 });
  wm.addSign({ x: -62, y: 30.2, z: -64 }, { x: 4.4, y: 1.1, z: 0.1 }, 0, 'GUN BUTTON', '#145a32', '#ffffff', gunUnlocked ? 'PRESSED!' : 'PRESS ME');
  wm.addInteractable({ x: -62, y: 29.0, z: -64 }, 3.4, 'Press Big Green GUN BUTTON', () => {
    wm.audio.playChime(920);
    wm.saveManager.data.unlocks.gunButton = true;
    wm.saveManager.unlockCollectable('gun_button', 'keyItems');
    wm.saveManager.data.scp += 15;
    wm.saveManager.save();
    wm.ui.notify('🔫 GREEN GUN BUTTON PRESSED! Guns fApp & Gun Pads unlocked (+15 SCP)!');
  });

  // 11. Statue in North-East corner + Knockdown game
  wm.addStaticBox({ x: 58, y: 1.5, z: -58 }, { x: 7, y: 3, z: 7 }, 0x7f8c8d);
  wm.addStaticBox({ x: 58, y: 5.5, z: -58 }, { x: 2.2, y: 5.5, z: 2.2 }, 0x95a5a6);
  wm.addStaticBox({ x: 58, y: 9.2, z: -58 }, { x: 2.4, y: 2.2, z: 2.4 }, 0xfbc531);
  wm.addSign({ x: 58, y: 3.6, z: -54.2 }, { x: 5.2, y: 1.1, z: 0.1 }, Math.PI, 'NE KNOCKDOWN', '#2c3e50', '#fbc531', 'THROW STUFF AT PINS!');
  const spawnPins = () => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c <= r; c++) {
        wm.addProp('cone', { x: 56.5 + (c - r * 0.5) * 1.1, y: 0.6, z: -48 - r * 1.1 });
      }
    }
  };
  spawnPins();
  wm.addInteractable({ x: 58, y: 0.05, z: -53.2 }, 3.0, 'Play Knockdown Mini-Game', () => {
    spawnPins();
    wm.saveManager.data.money += 20;
    wm.saveManager.data.scp += 5;
    wm.saveManager.unlockCollectable('knockdown_cup', 'trophies');
    wm.saveManager.save();
    wm.audio.playChime(700);
    wm.ui.notify('🎳 Knockdown pins spawned! +£20 & +5 SCP! Smash them!');
  });

  // 12. Skate Area (South-West)
  wm.addStaticBox({ x: -46, y: 0.05, z: 48 }, { x: 20, y: 0.2, z: 18 }, 0x636e72);
  wm.addStaticBox({ x: -50, y: 1.0, z: 48 }, { x: 5, y: 2.0, z: 8 }, 0x95a5a6);
  wm.addJumpPad({ x: -42, y: 0.1, z: 48 }, 24);
  wm.addTrampoline({ x: -39, y: 0, z: 54 }, 1.8, 22);
  wm.addSign({ x: -46, y: 2.5, z: 38.8 }, { x: 5.4, y: 1.1, z: 0.1 }, Math.PI, 'SWINDON SKATE PARK', '#2d3436', '#00d2d3');

  // 13. IC-Car Stadium (South-East)
  wm.addStaticBox({ x: 54, y: 0.05, z: 46 }, { x: 26, y: 0.2, z: 22 }, 0x8c7ae6);
  wm.addStaticBox({ x: 54, y: 1.4, z: 34.5 }, { x: 26, y: 2.8, z: 1.5 }, 0xe84118);
  wm.addStaticBox({ x: 54, y: 1.4, z: 57.5 }, { x: 26, y: 2.8, z: 1.5 }, 0xe84118);
  wm.addSign({ x: 54, y: 3.4, z: 33.5 }, { x: 6.4, y: 1.2, z: 0.1 }, Math.PI, 'IC-CAR STADIUM', '#192a56', '#fbc531');
  for (let i = 0; i < 6; i++) wm.addProp('cone', { x: 48 + i * 2.4, y: 0.5, z: 46 });

  // 14. Hole in a Wall & Sewer / Basement Entry
  wm.addStaticBox({ x: -58, y: 2.2, z: 26 }, { x: 1.2, y: 4.4, z: 8 }, 0x576574);
  wm.addStaticBox({ x: -55, y: 0.08, z: 26 }, { x: 3.2, y: 0.2, z: 3.2 }, 0x101712);
  wm.addSign({ x: -56.5, y: 3.2, z: 26 }, { x: 3.8, y: 0.9, z: 0.1 }, Math.PI / 2, 'HOLE IN WALL', '#101712', '#4cd137', 'BASEMENT & SEWER');
  wm.addInteractable({ x: -55, y: 0.05, z: 26 }, 2.6, 'Drop into Swindon Basement / Sewer', () => {
    wm.loadZone('sewer');
  });

  // 15. Town Edge Gate
  wm.addStaticBox({ x: 0, y: 3.0, z: -86 }, { x: 16, y: 6, z: 1.5 }, 0xc0392b);
  wm.addSign({ x: 0, y: 4.0, z: -84.9 }, { x: 9.0, y: 1.6, z: 0.1 }, 0, 'SWINDON TOWN GATE', '#2c3e50', '#fbc531', 'OPENS IN PROMPT 2');
  wm.addInteractable({ x: 0, y: 0.05, z: -83.5 }, 3.2, 'Inspect Swindon Town Gate', () => {
    wm.ui.notify('🚧 Road out of Swindon is closed for construction — opens in Prompt 2!');
  });

  // 16. Bus Stops, Phone Boxes, Bins, Microscopes & Physics Toys
  wm.addStaticBox({ x: 9.5, y: 1.6, z: -6 }, { x: 1.2, y: 3.2, z: 1.2 }, 0xd63031);
  wm.addStaticBox({ x: -9.5, y: 1.5, z: -26 }, { x: 2.0, y: 3.0, z: 4.2 }, 0x0984e3);
  wm.addSign({ x: -9.5, y: 3.2, z: -26 }, { x: 3.4, y: 0.8, z: 0.1 }, Math.PI / 2, 'SWINDON BUS', '#0984e3', '#ffffff', 'BIN DAY EVERY DAY');

  wm.addStaticBox({ x: 10, y: 0.5, z: -22 }, { x: 0.6, y: 1.0, z: 0.6 }, 0x00d2d3, { emissive: 0x005566 });
  wm.addInteractable({ x: 10, y: 0.05, z: -22 }, 2.2, 'Collect Swindon Microscope #1', () => {
    if (wm.saveManager.unlockCollectable('micro_1', 'microscopes')) {
      wm.audio.playChime(820);
      wm.ui.notify('🔬 Found Swindon Microscope #1!');
    } else {
      wm.ui.notify('🔬 Microscope #1 already collected!');
    }
  });

  wm.addCannon({ x: 0, y: 0, z: -14 }, 0, 'Town Square Cannon');
  wm.addCannon({ x: -16, y: 0, z: 36 }, Math.PI * 0.25, 'Park Cannon');
  wm.addTrampoline({ x: 0, y: 0, z: 6 }, 2.0, 22);
  wm.addFan({ x: -14, y: 0, z: -28 }, 16, 48);

  const barrelSpots = [
    { x: 6, y: 1, z: -4 }, { x: 7.2, y: 1, z: -4 },
    { x: -12, y: 1, z: 8 }, { x: 18, y: 1, z: -8 },
    { x: 50, y: 1, z: -46 },
  ];
  for (const bp of barrelSpots) wm.addExplodingBarrel(bp);

  for (let i = 0; i < 14; i++) {
    const side = i % 2 === 0 ? -8.5 : 8.5;
    wm.addProp('bin', { x: side, y: 1.0, z: -55 + i * 8 });
  }
  wm.addProp('fridge', { x: 8, y: 1.2, z: 12 });
  wm.addProp('dumpster', { x: -12, y: 1.2, z: 18 });
  wm.addProp('chair', { x: 11, y: 1.0, z: 16 });
  wm.addProp('ball', { x: -5, y: 1.0, z: 10 });
  wm.addProp('crate', { x: -8, y: 1.0, z: 2 });
  wm.addBalloon({ x: 5, y: 2.5, z: 12 }, 0xff6b81);
  wm.addBalloon({ x: -6, y: 2.5, z: -10 }, 0x4cd137);

  const npcSpots = [
    ['frog', { x: 4, y: 1.5, z: 8 }],
    ['frog', { x: -6, y: 1.5, z: -12 }],
    ['frog', { x: 15, y: 1.5, z: -4 }],
    ['frog', { x: -18, y: 1.5, z: 6 }],
    ['cat', { x: 12, y: 1.5, z: 20 }],
    ['pig', { x: -14, y: 1.5, z: -22 }],
  ];
  for (const [kind, p] of npcSpots) wm.addNPC(kind, p);

  return { spawnPos: { x: 0, y: 2.5, z: 18 }, spawnYaw: Math.PI };
}

function _buildInstancedDecor(wm) {
  const dashGeo = new THREE.BoxGeometry(0.45, 0.04, 3.2);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf5f6fa });
  const dashes = new THREE.InstancedMesh(dashGeo, dashMat, 48);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let i = -12; i < 12; i++) {
    dummy.position.set(0, 0.06, i * 7);
    dummy.rotation.y = 0;
    dummy.updateMatrix();
    dashes.setMatrixAt(idx++, dummy.matrix);
  }
  for (let i = -12; i < 12; i++) {
    dummy.position.set(i * 7, 0.06, 0);
    dummy.rotation.y = Math.PI / 2;
    dummy.updateMatrix();
    dashes.setMatrixAt(idx++, dummy.matrix);
  }
  wm.zoneGroup.add(dashes);

  const poleGeo = new THREE.CylinderGeometry(0.14, 0.18, 4.5, 6);
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x353b48 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, 16);
  for (let i = 0; i < 16; i++) {
    const z = -60 + (i % 8) * 17;
    const x = i < 8 ? -8.5 : 8.5;
    dummy.position.set(x, 2.25, z);
    dummy.rotation.y = 0;
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
  }
  wm.zoneGroup.add(poles);
}

export function buildSwindonInterior(wm, zoneId) {
  const roomColor = {
    court: 0x574b90,
    planning: 0x3d5a58,
    gallery: 0x0984e3,
    gym: 0x353b48,
    coffee: 0x5d4037,
    sewer: 0x1e272e,
  }[zoneId] || 0x444444;

  wm.addStaticBox({ x: 0, y: -0.5, z: 0 }, { x: 28, y: 1, z: 26 }, 0x2f3640);
  wm.addStaticBox({ x: 0, y: 9.5, z: 0 }, { x: 28, y: 0.6, z: 26 }, 0x1e272e);
  wm.addStaticBox({ x: 0, y: 4.5, z: -13 }, { x: 28, y: 9, z: 1 }, roomColor);
  wm.addStaticBox({ x: 0, y: 4.5, z: 13 }, { x: 28, y: 9, z: 1 }, roomColor);
  wm.addStaticBox({ x: -14, y: 4.5, z: 0 }, { x: 1, y: 9, z: 26 }, roomColor);
  wm.addStaticBox({ x: 14, y: 4.5, z: 0 }, { x: 1, y: 9, z: 26 }, roomColor);

  const exitSwindonAt = {
    court: { x: -24, y: 2.5, z: 12 },
    planning: { x: 26, y: 2.5, z: 9 },
    gallery: { x: -28, y: 2.5, z: -8 },
    gym: { x: 28, y: 2.5, z: -8 },
    coffee: { x: 24, y: 2.5, z: -28 },
    sewer: { x: -52, y: 2.5, z: 26 },
  }[zoneId] || { x: 0, y: 2.5, z: 18 };

  wm.addStaticBox({ x: 0, y: 2.1, z: 12.2 }, { x: 2.8, y: 4.2, z: 0.4 }, 0x4cd137);
  wm.addSign({ x: 0, y: 3.3, z: 11.9 }, { x: 2.8, y: 0.8, z: 0.1 }, Math.PI, 'EXIT TO SWINDON', '#145a32', '#ffffff');
  wm.addInteractable({ x: 0, y: 0.05, z: 10.6 }, 2.6, 'Exit to Swindon', () => {
    wm.loadZone('swindon', exitSwindonAt);
  });

  if (zoneId === 'court') {
    wm.addStaticBox({ x: 0, y: 1.2, z: -5.5 }, { x: 6, y: 2.4, z: 2 }, 0x6d4c41);
    wm.addSign({ x: 0, y: 3.5, z: -12.3 }, { x: 5.5, y: 1.4, z: 0.1 }, 0, 'FROG COURT', '#2c2c54', '#fbc531', 'ORDER IN SWINDON');
    for (let i = -3; i <= 3; i++) {
      wm.addStaticBox({ x: i * 0.9, y: 2.2, z: -9.5 }, { x: 0.14, y: 4.4, z: 0.14 }, 0x7f8fa6);
    }
    wm.addNPC('frog', { x: 0, y: 1.2, z: -11.0 });
    wm.addStaticBox({ x: -7, y: 0.6, z: -2 }, { x: 1.8, y: 1.2, z: 1.8 }, 0xfbc531);
    wm.addInteractable({ x: -7, y: 0.05, z: -0.2 }, 2.3, 'Claim Key to the City & SCP Trophy', () => {
      wm.saveManager.unlockCollectable('key_city', 'keyItems');
      wm.saveManager.unlockCollectable('scp_trophy', 'trophies');
      wm.saveManager.unlockCostume('royal');
      wm.audio.playChime(880);
      wm.ui.notify('🗝️ Claimed Key to the City, SCP Trophy & Mayor Costume!');
    });
  } else if (zoneId === 'planning') {
    wm.addStaticBox({ x: 0, y: 2.4, z: -11.5 }, { x: 8, y: 3.6, z: 0.4 }, 0x8d5524);
    wm.addSign({ x: 0, y: 2.5, z: -11.2 }, { x: 7.2, y: 2.8, z: 0.08 }, 0, 'TOWN CHANGELOG', '#f5f6fa', '#2f3640', 'BY GAZ & HAL FROM FAYJU');
    wm.addInteractable({ x: 0, y: 0.05, z: -9.2 }, 2.8, 'Read Planning Office Changelog', () => {
      wm.ui.openChangelogModal();
    });
  } else if (zoneId === 'gallery') {
    wm.addSign({ x: -13.3, y: 3.5, z: -4 }, { x: 3.8, y: 2.6, z: 0.1 }, Math.PI / 2, 'FROGGY MONA', '#fbc531', '#1e272e', 'BY FAYJU');
    wm.addSign({ x: -13.3, y: 3.5, z: 4 }, { x: 3.8, y: 2.6, z: 0.1 }, Math.PI / 2, 'THE FART', '#e84118', '#ffffff', 'OIL ON CANVAS');
    wm.addSign({ x: 13.3, y: 3.5, z: 0 }, { x: 4.2, y: 2.6, z: 0.1 }, -Math.PI / 2, 'SWINDON SUNSET', '#9b59b6', '#ffffff', 'GALLERY COLLECTION');

    wm.addStaticBox({ x: 0, y: 1.8, z: -4 }, { x: 9.0, y: 3.6, z: 6.5 }, 0x1e90ff, { noCollider: true });
    wm.addStaticBox({ x: -4.6, y: 1.8, z: -4 }, { x: 0.3, y: 3.6, z: 6.5 }, 0x82ccdd);
    wm.addStaticBox({ x: 4.6, y: 1.8, z: -4 }, { x: 0.3, y: 3.6, z: 6.5 }, 0x82ccdd);
    wm.addStaticBox({ x: 0, y: 1.8, z: -7.3 }, { x: 9.2, y: 3.6, z: 0.3 }, 0x82ccdd);
    wm.addStaticBox({ x: 0, y: 1.8, z: -0.7 }, { x: 9.2, y: 3.6, z: 0.3 }, 0x82ccdd);
    wm.physics.waterZones.push({ pos: new THREE.Vector3(0, 1.8, -4), half: new THREE.Vector3(4.3, 1.8, 3.0) });

    const sharkGrp = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 2.2), new THREE.MeshLambertMaterial({ color: 0x718093 }));
    const sFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.55), new THREE.MeshLambertMaterial({ color: 0x57606f }));
    sFin.position.set(0, 0.55, -0.1);
    sharkGrp.add(sBody, sFin);
    sharkGrp.position.set(0, 2.0, -4);
    wm.zoneGroup.add(sharkGrp);
    wm.sharks.push({ mesh: sharkGrp, center: new THREE.Vector3(0, 2.0, -4), radius: 2.3, angle: 0 });

    wm.addStaticBox({ x: 9.5, y: 0.6, z: -8 }, { x: 0.7, y: 1.2, z: 0.7 }, 0x00d2d3, { emissive: 0x004d55 });
    wm.addInteractable({ x: 9.5, y: 0.05, z: -6.8 }, 2.2, 'Collect Gallery Microscope #2', () => {
      if (wm.saveManager.unlockCollectable('micro_2', 'microscopes')) {
        wm.audio.playChime(820);
        wm.ui.notify('🔬 Found Gallery Microscope #2!');
      } else {
        wm.ui.notify('🔬 Gallery Microscope #2 already collected!');
      }
    });
  } else if (zoneId === 'gym') {
    for (let i = 0; i < 3; i++) {
      wm.addStaticBox({ x: -8 + i * 3.2, y: 0.3, z: -7 }, { x: 1.4, y: 0.6, z: 2.8 }, 0x2f3640);
      wm.addStaticBox({ x: -8 + i * 3.2, y: 1.3, z: -8.2 }, { x: 1.4, y: 1.4, z: 0.3 }, 0x7f8fa6);
    }
    wm.addProp('barbell', { x: -7, y: 0.8, z: 2 });
    wm.addProp('barbell', { x: -4.5, y: 0.8, z: 2 });
    wm.addStaticBox({ x: 6.5, y: 0.1, z: -3 }, { x: 7.5, y: 0.2, z: 9.0 }, 0x00a8ff, { noCollider: true });
    wm.physics.waterZones.push({ pos: new THREE.Vector3(6.5, 0.8, -3), half: new THREE.Vector3(3.75, 1.2, 4.5) });
    wm.addStaticBox({ x: 0, y: 1.1, z: -11.5 }, { x: 2.2, y: 2.2, z: 1.2 }, 0xe84118);
    wm.addSign({ x: 0, y: 2.7, z: -11.4 }, { x: 3.2, y: 0.9, z: 0.1 }, 0, 'fSPORT TERMINAL', '#c23616', '#fbc531', 'UNLOCK APP');
    wm.addInteractable({ x: 0, y: 0.05, z: -9.8 }, 2.5, 'Unlock fSport App', () => {
      wm.saveManager.data.unlocks.fSport = true;
      wm.saveManager.unlockCollectable('fsport_app', 'keyItems');
      wm.saveManager.unlockCostume('gymbro');
      wm.saveManager.save();
      wm.audio.playChime(880);
      wm.ui.notify('🏅 Unlocked fSport App Chip & Fart Athlete Costume!');
    });
  } else if (zoneId === 'coffee') {
    wm.addStaticBox({ x: 0, y: 0.8, z: -6.5 }, { x: 8.5, y: 1.6, z: 2.2 }, 0x8d5524);
    wm.addSign({ x: 0, y: 3.4, z: -11.8 }, { x: 6.2, y: 1.4, z: 0.1 }, 0, 'FROG MILK COFFEE CO.', '#3d2516', '#f7d794', 'FROGGY ESPRESSO');
    wm.addProp('chair', { x: -5, y: 0.8, z: 1 });
    wm.addProp('chair', { x: 5, y: 0.8, z: 1 });
    wm.addInteractable({ x: 0, y: 0.05, z: -4.2 }, 2.6, 'Drink Frog Milk Espresso (+Super Fart Charge!)', () => {
      wm.frog.sprintCharge = 1.0;
      wm.frog.sprintEyesActive = true;
      wm.audio.playChime(760);
      wm.ui.notify('☕ Espresso boost! Sprint Eyes activated — press JUMP for a Super Fart!');
    });
  } else if (zoneId === 'sewer') {
    wm.addSign({ x: 0, y: 3.4, z: -12.3 }, { x: 7.4, y: 1.4, z: 0.1 }, 0, 'SECRET BASEMENT', '#101712', '#4cd137', 'SPACESHIP DOOR & SEWERS');
    wm.addStaticBox({ x: -5.5, y: 2.2, z: -11.8 }, { x: 4.0, y: 4.4, z: 0.8 }, 0x57606f);
    wm.addSign({ x: -5.5, y: 3.2, z: -11.3 }, { x: 3.4, y: 0.9, z: 0.1 }, 0, 'SPACESHIP DOOR', '#2f3640', '#ff4757', 'CODE LOCKED');
    wm.addInteractable({ x: -5.5, y: 0.05, z: -9.8 }, 2.5, 'Inspect Code-Locked Spaceship Door', () => {
      wm.ui.notify('🛸 Spaceship Door is code-locked! Keycodes & Moon storyline arrive in Prompt 3!');
    });

    wm.addStaticBox({ x: 6.5, y: 1.8, z: -11.8 }, { x: 3.6, y: 3.6, z: 0.8 }, 0x2ecc71);
    wm.addSign({ x: 6.5, y: 3.2, z: -11.3 }, { x: 3.4, y: 0.9, z: 0.1 }, 0, 'SEWER ENTRY', '#145a32', '#ffffff', 'PROMPT 2');
    wm.addInteractable({ x: 6.5, y: 0.05, z: -9.8 }, 2.5, 'Check Sewer Tunnel Gate', () => {
      wm.ui.notify('🕳️ Swindon Sewers & Shark Boss open in Prompt 2!');
    });
  }

  return { spawnPos: { x: 0, y: 2.0, z: 7.5 }, spawnYaw: Math.PI };
}
