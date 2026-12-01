// Crop growth: how each seed advances through its five stages and what a harvest pays.

import { CROPS, CROP_LIST, MAX_STAGE, STAGE_NAMES, cropValue } from './config.js';

export const STAGES = STAGE_NAMES;

export function newPlant(type) {
  return { type, grow: 0, wateredToday: false, stage: 0, ripe: false };
}

/** Growth per day for a bed, before the season multiplier: dry stalls, soaked surges. */
export function moistureRate(moisture) {
  if (moisture >= 80) return 1.35;
  if (moisture >= 45) return 1.0;
  if (moisture >= 15) return 0.55;
  return 0.18;
}

export function stageOf(plant) {
  if (!plant) return -1;
  const need = CROPS[plant.type].growthDays;
  if (plant.grow >= need - 1e-6) return MAX_STAGE;
  return Math.max(0, Math.min(MAX_STAGE - 1, Math.floor((plant.grow / need) * MAX_STAGE)));
}

export function stageName(plant) {
  const s = stageOf(plant);
  return s < 0 ? '—' : STAGES[s];
}

/** Advance one plant by a day. Returns { stageChanged, grew } for the dawn summary. */
export function advancePlant(plant, moisture, seasonFactor) {
  const before = stageOf(plant);
  const need = CROPS[plant.type].growthDays;
  plant.grow = Math.min(need, plant.grow + moistureRate(moisture) * seasonFactor);
  plant.stage = stageOf(plant);
  plant.ripe = plant.stage >= MAX_STAGE;
  return { grew: plant.grow > 0, stageChanged: plant.stage > before, stage: plant.stage };
}

export function bitePlant(plant) {
  const need = CROPS[plant.type].growthDays;
  plant.grow = Math.max(0, plant.grow - need / 4);
  plant.stage = stageOf(plant);
  plant.ripe = false;
}

export function harvestValue(type, seasonId) {
  return cropValue(type, seasonId);
}

export function cropLabel(type) {
  return CROPS[type] ? CROPS[type].name : type;
}

export function allCropIds() {
  return CROP_LIST.slice();
}

export function growthPercent(plant) {
  if (!plant) return 0;
  const need = CROPS[plant.type].growthDays;
  return Math.max(0, Math.min(1, plant.grow / need));
}
