// Tuning constants for KEBUN SENJA. Every number that shapes a run lives here.

export const VIEW = { w: 1280, h: 800 };

export const PALETTE = {
  ink: '#2b1d2a',
  plum: '#3a2438',
  plumSoft: '#4b3046',
  cream: '#f7ead2',
  creamDim: '#d9c6a8',
  gold: '#f2b64c',
  goldDeep: '#c98a2e',
  amber: '#e8894a',
  rose: '#c96f7a',
  sage: '#7d9a63',
  sageDeep: '#4f6b45',
  leaf: '#8fb46a',
  leafDeep: '#5d8148',
  soil: '#8a5a3c',
  soilDark: '#6a422c',
  soilWet: '#5a3826',
  skyTop: '#f9d9a4',
  skyMid: '#f4a97a',
  skyLow: '#e07f63',
  dusk: '#2a1b3d',
  night: '#161228',
  water: '#7fc6d6',
};

export const SEASONS = [
  {
    id: 'spring', name: 'Spring', short: 'Spr', days: 5,
    blurb: 'Gentle rain, eager growth',
    dry: 16, rainChance: 0.42,
    sky: ['#ffe3b0', '#f7b183', '#e98f6b'],
    grass: '#93b06a', grassDark: '#6f8d55', hill: '#7c9a68', hillFar: '#a9b98a',
  },
  {
    id: 'summer', name: 'Summer', short: 'Sum', days: 5,
    blurb: 'Hot sun, thirsty soil',
    dry: 34, rainChance: 0.14,
    sky: ['#ffd79b', '#f4a273', '#dd7a63'],
    grass: '#9aa962', grassDark: '#74854b', hill: '#88955c', hillFar: '#b0b487',
  },
  {
    id: 'autumn', name: 'Autumn', short: 'Aut', days: 5,
    blurb: 'Cool air, golden harvest',
    dry: 22, rainChance: 0.26,
    sky: ['#f6d3a0', '#e8a877', '#c47d63'],
    grass: '#a3a066', grassDark: '#7d7c4d', hill: '#8d8a58', hillFar: '#b6ac83',
  },
];

export const CROPS = {
  lobak: {
    id: 'lobak', name: 'Lobak', english: 'Radish', key: '1',
    growthDays: 1, value: 3, color: '#f0dccb', accent: '#d47b88',
    leaf: '#9cc072', leafDeep: '#6e9450', bloom: '#f6e7d8',
    note: 'One day to ripen. Quick coin, humble table.',
  },
  tomat: {
    id: 'tomat', name: 'Tomat', english: 'Tomato', key: '2',
    growthDays: 2, value: 6, color: '#d9503f', accent: '#f08a6c',
    leaf: '#7fae63', leafDeep: '#557f43', bloom: '#f4d76a',
    note: 'Two days. Heavy vines, steady money.',
  },
  labu: {
    id: 'labu', name: 'Labu', english: 'Pumpkin', key: '3',
    growthDays: 3, value: 11, color: '#e8873c', accent: '#f6b25e',
    leaf: '#6f9c58', leafDeep: '#4c7340', bloom: '#f3c94f',
    note: 'Three days. A fat, patient prize.',
  },
  melon: {
    id: 'melon', name: 'Melon Bulan', english: 'Moonmelon', key: '4',
    growthDays: 4, value: 18, color: '#e9e6c2', accent: '#a8c48a',
    leaf: '#7ba265', leafDeep: '#54784a', bloom: '#f0efd2',
    note: 'Four days. Doubles its worth in Summer and Autumn.',
  },
};

export const CROP_LIST = ['lobak', 'tomat', 'labu', 'melon'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Flowering', 'Ripe'];
export const MAX_STAGE = 4;

export const START_SEEDS = { lobak: 8, tomat: 6, labu: 5, melon: 4 };
export const START_COINS = 12;
export const HARVEST_GOAL = 40;
export const LANTERN_COST = 5;

export const DAYS_PER_SEASON = 5;
export const TOTAL_DAYS = 15;

export const BEDS = { cols: 4, rows: 3, w: 168, h: 104, gapX: 38, gapY: 16, x: 247, y: 232 };

export function bedRects() {
  const out = [];
  for (let r = 0; r < BEDS.rows; r++) {
    for (let c = 0; c < BEDS.cols; c++) {
      out.push({
        i: out.length, col: c, row: r,
        x: BEDS.x + c * (BEDS.w + BEDS.gapX),
        y: BEDS.y + r * (BEDS.h + BEDS.gapY),
        w: BEDS.w, h: BEDS.h,
      });
    }
  }
  return out;
}

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[idx];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function cropValue(type, seasonId) {
  const crop = CROPS[type];
  if (!crop) return 0;
  if (type === 'melon' && (seasonId === 'summer' || seasonId === 'autumn')) return crop.value * 2;
  return crop.value;
}
