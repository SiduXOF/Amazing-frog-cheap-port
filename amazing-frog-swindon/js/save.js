import { DEFAULT_BUTTON_LAYOUT, SAVE_KEY } from './config.js';

const SAVE_VERSION = 1;

export function createDefaultSave() {
  return {
    version: SAVE_VERSION,
    zone: 'hideout',
    swindonPos: { x: 0, y: 2.5, z: 18 },
    money: 25,
    bankBalance: 0,
    scp: 0,
    unlocks: {
      gunButton: false,
      fSport: false,
      bankATM: false,
      costumes: ['classic'],
      currentCostume: 'classic',
      trophies: [],
      microscopes: [],
      keyItems: [],
      knockdownsBest: 0,
      bankMilestones: [],
    },
    settings: {
      quality: 'auto',
      volume: 0.75,
      sfxVolume: 0.85,
      timeMode: 'natural',
      fixedHour: 12.5,
      cameraMode: 'easy',
    },
    controls: {
      buttonScale: 1.0,
      layout: JSON.parse(JSON.stringify(DEFAULT_BUTTON_LAYOUT)),
    },
  };
}

export class SaveManager {
  constructor() {
    this.data = this.load();
  }

  hasSavedData() {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }

  load() {
    const def = createDefaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        unlocks: { ...def.unlocks, ...(parsed.unlocks || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        controls: {
          ...def.controls,
          ...(parsed.controls || {}),
          layout: { ...def.controls.layout, ...((parsed.controls && parsed.controls.layout) || {}) },
        },
      };
    } catch {
      return def;
    }
  }

  save() {
    try {
      this.data.version = SAVE_VERSION;
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota/private mode errors gracefully
    }
  }

  reset() {
    this.data = createDefaultSave();
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
  }

  unlockCollectable(id, category = 'keyItems') {
    const arr = this.data.unlocks[category];
    if (Array.isArray(arr) && !arr.includes(id)) {
      arr.push(id);
      this.save();
      return true;
    }
    return false;
  }

  unlockCostume(costumeId) {
    if (!this.data.unlocks.costumes.includes(costumeId)) {
      this.data.unlocks.costumes.push(costumeId);
      this.save();
      return true;
    }
    return false;
  }
}
