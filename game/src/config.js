// Gobble Run: every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Distance in metres the turkey must cover to escape through the kitchen window. */
export const ESCAPE_DISTANCE = 2000;
/** Pixels of scroll that make one metre. */
export const PX_PER_METRE = 12;

export const TURKEY = {
  x: 260,
  width: 64,
  height: 78,
  duckHeight: 44,
  jumpSpeed: 1040,
  gravity: 2200,
  maxFall: 1200,
};

export const FARMER = {
  startGap: 260,
  maxGap: 430,
  catchGap: 0,
  /** Pixels per second the farmer gains on a steady run. */
  gainRate: 5,
  /** Extra gain while the farmer is close and the turkey is slow. */
  closeGain: 8,
  closeRange: 110,
  /** Gap lost on a hit, and gained per corn cob. */
  hitLoss: 70,
  cornGain: 10,
  cleanPassGain: 4,
  hideGain: 34,
};

export const LIVES = 3;

/** World scroll speed, pixels per second, by stage. */
export const SPEED = { start: 330, perStage: 55, max: 560, chiliBoost: 1.45 };

export const STAGES = [
  { name: 'Farmyard', until: 500, sky: 'farmyard' },
  { name: 'The Barn', until: 1200, sky: 'barn' },
  { name: 'The Kitchen', until: ESCAPE_DISTANCE, sky: 'kitchen' },
];

export const SPAWN = {
  /** Seconds between obstacle groups; shrinks as the run goes on. */
  startInterval: 1.55,
  minInterval: 0.85,
  intervalShrink: 0.00045,
  cornInterval: 1.9,
  featherEvery: 3,
  chiliEvery: 4,
};

export const POINTS = { corn: 10, feather: 25, chili: 15, stageClear: 100, metre: 1 };

export const PALETTE = {
  skyTop: '#f7b733',
  skyMid: '#fcdd8a',
  skyBottom: '#f9e8c0',
  barnWood: '#9c6b32',
  barnDark: '#7a4f24',
  kitchenWall: '#f3e2c7',
  kitchenTile: '#c96f4a',
  ground: '#7a9e4b',
  groundDark: '#5d7f38',
  dirt: '#b07a45',
  turkeyBody: '#8a5a2e',
  turkeyDark: '#6b4423',
  turkeyBelly: '#c98d4b',
  featherRed: '#c0392b',
  featherOrange: '#e67e22',
  featherGold: '#f1c40f',
  head: '#e8e0d0',
  wattle: '#e5534b',
  beak: '#f39c12',
  farmerShirt: '#4a7ab5',
  farmerOveralls: '#33507e',
  farmerSkin: '#e8b98a',
  farmerHat: '#7a5a2e',
  knifeBlade: '#d7dde6',
  knifeHandle: '#4a2e1a',
  oven: '#3d3d3d',
  ovenFire: '#ff7b24',
  corn: '#f2c94c',
  cornLeaf: '#4e9e3f',
  chili: '#d63031',
  panel: '#2b2118',
  text: '#fff8ea',
  muted: '#d8c9a8',
  danger: '#e74c3c',
  good: '#7bc96f',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
