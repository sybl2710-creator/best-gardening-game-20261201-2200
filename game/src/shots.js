// Deterministic staging for the four screenshot scenes: ?shot=start|day|night|end&seed=1

import { CROPS, CROP_LIST } from './config.js';
import { newPlant } from './plants.js';

function setPlant(world, bedIndex, type, grow) {
  const bed = world.beds[bedIndex];
  bed.crop = newPlant(type);
  bed.crop.grow = grow;
  bed.crop.stage = 0;
  bed.crop.ripe = false;
  world.updateAllStages();
}

function setMoisture(world, index, value) {
  world.beds[index].moisture = value;
}

function park(game, x, y, facing) {
  game.mira.x = x;
  game.mira.y = y;
  game.mira.facing = facing;
  game.mira.watering = 0;
  game.mira.moving = false;
}

function stageGarden(world) {
  // five stages across the beds, one weed bed, two ripe crops
  setPlant(world, 0, 'lobak', 1.0);        // ripe
  setPlant(world, 1, 'tomat', 2.0);        // ripe
  setPlant(world, 2, 'lobak', 0.62);       // flowering
  setPlant(world, 3, 'tomat', 1.45);       // flowering
  setPlant(world, 4, 'labu', 1.55);        // leafy
  setPlant(world, 5, 'melon', 2.1);        // leafy
  setPlant(world, 6, 'tomat', 0.55);       // sprout
  setPlant(world, 7, 'melon', 1.05);       // sprout
  setPlant(world, 8, 'labu', 0.3);         // seed
  setPlant(world, 9, 'melon', 3.0);        // flowering
  setPlant(world, 10, 'labu', 3.0);        // ripe
  setPlant(world, 11, 'lobak', 0.15);      // seed
  world.beds[8].weed = { name: 'Rumput liar', age: 1 };
  const wet = [88, 62, 46, 30, 72, 55, 38, 20, 12, 66, 80, 44];
  wet.forEach((v, i) => setMoisture(world, i, v));
}

export function applyShot(game, name) {
  const world = game.world;
  game.shot = name;
  game.mode = 'play';
  game.shotFrozen = true;
  world.lastEvent = '';
  world.eventTime = null;
  world.daySummary = null;

  if (name === 'start') {
    world.day = 5;
    world.weather = { id: 'sun', rain: false, label: 'Cerah' };
    world.tomorrow = { id: 'rain', rain: true, label: 'Hujan' };
    stageGarden(world);
    world.harvest = { lobak: 4, tomat: 2, labu: 1, melon: 1 };
    world.totalHarvested = 8;
    world.coins = 46;
    world.seeds = { lobak: 7, tomat: 5, labu: 4, melon: 3 };
    park(game, 302, 646, 1);
    game.mira.watering = 0.8;
    game.mode = 'title';
    return;
  }

  if (name === 'day') {
    world.day = 4;
    world.weather = { id: 'sun', rain: false, label: 'Cerah' };
    world.tomorrow = { id: 'rain', rain: true, label: 'Hujan' };
    stageGarden(world);
    world.harvest = { lobak: 3, tomat: 2, labu: 1, melon: 0 };
    world.totalHarvested = 6;
    world.totalCoins = 31;
    world.coins = 34;
    world.seeds = { lobak: 6, tomat: 4, labu: 3, melon: 3 };
    world.lantern = false;
    park(game, 936, 644, -1);
    game.mira.watering = 1;
    game.ui.seed = 'tomat';
    game.ui.tool = 'seed';
    game.ui.watering = true;
    game.ui.hoverBed = world.beds[10];
    game.mode = 'play';
    return;
  }

  if (name === 'night') {
    world.day = 8;
    world.weather = { id: 'cloud', rain: false, label: 'Berawan' };
    world.tomorrow = { id: 'sun', rain: false, label: 'Cerah' };
    stageGarden(world);
    world.harvest = { lobak: 7, tomat: 5, labu: 3, melon: 1 };
    world.totalHarvested = 16;
    world.totalCoins = 96;
    world.coins = 58;
    world.seeds = { lobak: 9, tomat: 6, labu: 4, melon: 4 };
    world.lantern = true;
    world.lanternLitTonight = true;
    world.nightsSurvived = 7;
    world.snailsRepelled = 3;
    park(game, 560, 644, 1);
    game.mira.watering = 0;
    game.ui.seed = 'labu';
    game.ui.tool = 'can';
    game.ui.watering = false;
    game.stagedNight = true;
    world.snails = [
      { bed: world.beds[1], x: 0, y: 0, taken: false, phase: 0.4, trail: [] },
      { bed: world.beds[4], x: 0, y: 0, taken: false, phase: 2.1, trail: [] },
      { bed: world.beds[7], x: 0, y: 0, taken: false, phase: 4.2, trail: [] },
    ];
    for (const snail of world.snails) {
      snail.x = snail.bed.x + snail.bed.w * 0.66;
      snail.y = snail.bed.y + snail.bed.h * 0.58;
    }
    game.mode = 'play';
    return;
  }

  if (name === 'end') {
    world.day = 15;
    world.weather = { id: 'sun', rain: false, label: 'Cerah' };
    world.tomorrow = { id: 'sun', rain: false, label: 'Cerah' };
    stageGarden(world);
    world.harvest = { lobak: 12, tomat: 11, labu: 9, melon: 6 };
    world.totalHarvested = 38;
    world.totalCoins = 402;
    world.coins = 118;
    world.lantern = true;
    world.nightsSurvived = 14;
    world.snailsRepelled = 11;
    world.weedsCleared = 19;
    park(game, 520, 646, 1);
    game.stats = {
      win: true,
      harvested: 47,
      goal: 40,
      coins: 402,
      variety: 4,
      nights: 14,
      snails: 11,
      weeds: 19,
      varietyBonus: true,
    };
    game.mode = 'end';
    return;
  }
}

export const SHOT_NAMES = ['start', 'day', 'night', 'end'];
export const SHOT_CROPS = CROP_LIST.map((id) => CROPS[id].name);
