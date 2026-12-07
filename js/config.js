export const GAME_VERSION = '1.0.0-p1';
export const SAVE_KEY = 'amazing_frog_swindon_save_v1';

export const PHYSICS = {
  GRAVITY: -22.0,
  FIXED_DT: 1 / 60,
  MAX_ACCUM: 0.08,
};

// Rapier 32-bit interaction groups: (membership << 16) | filter
export const COLLISION_GROUPS = {
  WORLD: 0x0001,
  FROG_TORSO: 0x0002,
  FROG_LIMB: 0x0004,
  PROP: 0x0008,
  NPC: 0x0010,
  SENSOR: 0x0020,
};

export function makeInteractionGroup(membership, filter) {
  return ((membership & 0xffff) << 16) | (filter & 0xffff);
}

export const GROUPS = {
  WORLD: makeInteractionGroup(COLLISION_GROUPS.WORLD, 0xffff),
  FROG_TORSO: makeInteractionGroup(
    COLLISION_GROUPS.FROG_TORSO,
    COLLISION_GROUPS.WORLD | COLLISION_GROUPS.PROP | COLLISION_GROUPS.NPC | COLLISION_GROUPS.SENSOR
  ),
  FROG_LIMB: makeInteractionGroup(
    COLLISION_GROUPS.FROG_LIMB,
    COLLISION_GROUPS.WORLD | COLLISION_GROUPS.PROP | COLLISION_GROUPS.NPC
  ),
  PROP: makeInteractionGroup(
    COLLISION_GROUPS.PROP,
    COLLISION_GROUPS.WORLD | COLLISION_GROUPS.FROG_TORSO | COLLISION_GROUPS.FROG_LIMB | COLLISION_GROUPS.PROP | COLLISION_GROUPS.NPC
  ),
  NPC: makeInteractionGroup(
    COLLISION_GROUPS.NPC,
    COLLISION_GROUPS.WORLD | COLLISION_GROUPS.FROG_TORSO | COLLISION_GROUPS.FROG_LIMB | COLLISION_GROUPS.PROP | COLLISION_GROUPS.NPC
  ),
};

// Percentage screen coordinates (right/bottom friendly via x%, y%)
export const DEFAULT_BUTTON_LAYOUT = {
  jump:        { x: 89, y: 78 },
  sprint:      { x: 77, y: 83 },
  grab:        { x: 76, y: 64 },
  hit:         { x: 89, y: 56 },
  stand:       { x: 66, y: 76 },
  interact:    { x: 82, y: 40 },
  exitVehicle: { x: 82, y: 40 },
  phone:       { x: 92, y: 20 },
};

export const ZONES = {
  hideout:      { name: '🏠 The Hideout', outdoor: false, sky: 0x162218, fog: 0x162218 },
  costume_room: { name: '🚽 Costume Room', outdoor: false, sky: 0x1e2530, fog: 0x1e2530 },
  narnia:       { name: '❄️ Narnia', outdoor: true, sky: 0x151e38, fog: 0x2a3558, aurora: true },
  backyard:     { name: '🚀 Hideout Backyard', outdoor: true, sky: 0x6cb4ee, fog: 0x9cd0f8 },
  swindon:      { name: '🇬🇧 Swindon, UK', outdoor: true, sky: 0x74b9ff, fog: 0xaad6ff },
  court:        { name: '⚖️ Frog Court', outdoor: false, sky: 0x26201a, fog: 0x26201a },
  planning:     { name: '📋 Swindon Town Planning', outdoor: false, sky: 0x202724, fog: 0x202724 },
  gallery:      { name: '🦈 FArt Gallery', outdoor: false, sky: 0x14335c, fog: 0x14335c },
  gym:          { name: '🏋️ The Fart Gym', outdoor: false, sky: 0x242830, fog: 0x242830 },
  coffee:       { name: '☕ Frog Milk Coffee Co.', outdoor: false, sky: 0x2b1d14, fog: 0x2b1d14 },
  sewer:        { name: '🕳️ Swindon Basement / Sewer', outdoor: false, sky: 0x101712, fog: 0x101712 },
};

export const COSTUMES = [
  { id: 'classic', name: 'Classic Frog', color: 0x4cd137, belly: 0xc2ff91, hat: 'none', unlockDesc: 'Starter Frog' },
  { id: 'golden', name: 'Golden Frog', color: 0xfbc531, belly: 0xfff5b8, hat: 'crown', unlockDesc: 'Bank of Swindon / Court' },
  { id: 'narnia_frost', name: 'Narnia Frost', color: 0x74b9ff, belly: 0xe6f4ff, hat: 'scarf', unlockDesc: 'Visit TARDIS in Narnia' },
  { id: 'police', name: 'Swindon Bobby', color: 0x273c75, belly: 0x82ccdd, hat: 'bobby', unlockDesc: 'Police Station Roof Potty' },
  { id: 'royal', name: 'Mayor of Swindon', color: 0x8e44ad, belly: 0xf5d6ff, hat: 'tophat', unlockDesc: 'Key to the City in Court' },
  { id: 'gymbro', name: 'Fart Athlete', color: 0xe84118, belly: 0xffcccc, hat: 'headband', unlockDesc: 'Unlock fSport in Fart Gym' },
];

export const COLLECTABLES = [
  { id: 'lawnmower', category: 'keyItems', name: 'Lawnmower Die-Cast', icon: '🚜' },
  { id: 'gun_button', category: 'keyItems', name: 'Green Gun Button', icon: '🟢' },
  { id: 'fsport_app', category: 'keyItems', name: 'fSport App Chip', icon: '🏅' },
  { id: 'key_city', category: 'keyItems', name: 'Key to the City', icon: '🗝️' },
  { id: 'tardis_pass', category: 'trophies', name: 'Narnia TARDIS', icon: '🌀' },
  { id: 'scp_trophy', category: 'trophies', name: 'Court SCP Trophy', icon: '🏆' },
  { id: 'knockdown_cup', category: 'trophies', name: 'NE Knockdown Cup', icon: '🎳' },
  { id: 'bank_piggy', category: 'trophies', name: 'Hideout Piggy Bank', icon: '🐷' },
  { id: 'micro_1', category: 'microscopes', name: 'Swindon Microscope #1', icon: '🔬' },
  { id: 'micro_2', category: 'microscopes', name: 'Gallery Microscope #2', icon: '🔬' },
];

export const FAPPS = [
  { id: 'controls', name: 'Controls', icon: '🎮', implemented: true },
  { id: 'stuck', name: 'Stuck?', icon: '🆘', implemented: true },
  { id: 'settings', name: 'Settings', icon: '⚙️', implemented: true },
  { id: 'collectables', name: 'Collectables', icon: '🎒', implemented: true },
  { id: 'hideout', name: 'Hideout', icon: '🏠', implemented: true },
  { id: 'scp', name: 'SCP', icon: '🏛️', implemented: false, prompt: 'Prompt 2' },
  { id: 'spawnpoint', name: 'Spawn Point', icon: '📍', implemented: false, prompt: 'Prompt 2' },
  { id: 'guns', name: 'Guns', icon: '🔫', implemented: false, prompt: 'Prompt 2 (Unlock button on NW tower!)' },
  { id: 'bank', name: 'Bank', icon: '💷', implemented: false, prompt: 'Prompt 2 (Visit Bank in Swindon!)' },
  { id: 'knockdown', name: 'Knockdown', icon: '🎳', implemented: false, prompt: 'Prompt 2 (Play at NE Statue!)' },
  { id: 'emotes', name: 'Emotes', icon: '💃', implemented: false, prompt: 'Prompt 2' },
  { id: 'fsport', name: 'fSport', icon: '🏅', implemented: false, prompt: 'Prompt 2 (Unlock inside Fart Gym!)' },
  { id: 'frogs', name: 'Frogs', icon: '🐸', implemented: false, prompt: 'Prompt 3' },
  { id: 'weapons', name: 'Weapons', icon: '💣', implemented: false, prompt: 'Prompt 3' },
];
