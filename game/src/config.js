// Tuning + shared constants for TURKEY RUN. No browser in here: the world modules
// import these and run under Node tests as well as in the browser.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const STEP = 1 / 60;

export const LIVES = 3;
export const TOTAL_DISTANCE_M = 900; // metres to the Forest Gate
export const PX_PER_M = 2.4; // world pixels per metre (variant A)

// The three escalating acts: name, distance span, farmer pressure, knife pace.
export const ACTS = [
  { name: 'ACT 1 · BARNYARD', from: 0, to: 300, farmerSpeed: 26, knifeEvery: 2.6, knifeSpeed: 240, ovenCount: 1, tag: 'The farmer is walking. The oven is lit.' },
  { name: 'ACT 2 · CORNFIELD', from: 300, to: 600, farmerSpeed: 34, knifeEvery: 1.9, knifeSpeed: 320, ovenCount: 2, tag: 'The farmer is running. Knives fly in pairs.' },
  { name: 'ACT 3 · FOREST GATE', from: 600, to: 900, farmerSpeed: 44, knifeEvery: 1.4, knifeSpeed: 400, ovenCount: 2, tag: 'The farmer is sprinting. The gate is close — run!' },
];

export function actAt(distanceM) {
  for (let i = ACTS.length - 1; i >= 0; i -= 1) if (distanceM >= ACTS[i].from) return i;
  return 0;
}

export const COLORS = {
  duskSkyTop: '#2e1a4e',
  duskSkyMid: '#7a2e4d',
  duskSkyLow: '#e07840',
  ground: '#6b4a26',
  grass: '#7d9b3f',
  grassDark: '#5d7a2e',
  cornLeaf: '#4e7a26',
  cornGold: '#f2c94c',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#c97b2d',
  turkeyHead: '#d97b4f',
  turkeyWattle: '#c0392b',
  farmerShirt: '#3a6ea5',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9b25f',
  ovenBody: '#3c3c46',
  ovenGlow: '#ff7a1a',
  ovenFire: '#ffc23d',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  gravy: '#f7e8c9',
  hudPanel: 'rgba(20,12,8,0.72)',
  hudText: '#ffe9b8',
  danger: '#ff5340',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const BEST_KEY = 'turkey-run.best';
