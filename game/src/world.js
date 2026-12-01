// The garden's state: beds, moisture, weather, weeds, snails, stock and the day/season clock.

import {
  BEDS, bedRects, CROPS, CROP_LIST, SEASONS, START_COINS, START_SEEDS,
  TOTAL_DAYS, HARVEST_GOAL, LANTERN_COST, seasonOf, dayInSeason, cropValue,
} from './config.js';
import { Rng } from './random.js';
import { newPlant, advancePlant, bitePlant, stageOf, harvestValue } from './plants.js';

const WEED_NAMES = ['Rumput liar', 'Semanggi', 'Jelatang'];

export class World {
  constructor(seed = 1) {
    this.seed = seed;
    this.reset(seed);
  }

  reset(seed = this.seed) {
    this.seed = seed;
    this.rng = new Rng(seed);
    this.day = 1;
    this.coins = START_COINS;
    this.seeds = { ...START_SEEDS };
    this.harvest = { lobak: 0, tomat: 0, labu: 0, melon: 0 };
    this.totalHarvested = 0;
    this.totalCoins = 0;
    this.lantern = false;
    this.lanternLitTonight = false;
    this.waterUses = 0;
    this.plantings = 0;
    this.snailsRepelled = 0;
    this.weedsCleared = 0;
    this.nightsSurvived = 0;
    this.daySummary = null;
    this.lastEvent = '';
    this.miraWatering = 0;
    this.beds = bedRects().map((r) => ({
      ...r,
      crop: null,
      moisture: 40,
      weed: null,
      dew: 0,
      lantern: false,
    }));
    this.weather = this.rollWeather(1);
    this.tomorrow = this.rollWeather(2);
    for (const bed of this.beds) bed.moisture = this.rng.int(34, 62);
    this.updateAllStages();
  }

  get season() { return seasonOf(this.day); }
  get dayOfSeason() { return dayInSeason(this.day); }
  get seasonIndex() { return SEASONS.indexOf(this.season); }
  get isFestival() { return this.day >= TOTAL_DAYS; }
  get harvested() { return this.totalHarvested; }
  get goalMet() { return this.totalHarvested >= HARVEST_GOAL; }

  rollWeather(day) {
    const s = seasonOf(day);
    const rain = this.rng.chance(s.rainChance);
    return {
      id: rain ? 'rain' : (this.rng.chance(0.3) ? 'cloud' : 'sun'),
      rain,
      label: rain ? 'Hujan' : (this.rng.chance(0.35) ? 'Berawan' : 'Cerah'),
    };
  }

  updateAllStages() {
    for (const bed of this.beds) {
      if (bed.crop) {
        bed.crop.stage = stageOf(bed.crop);
        bed.crop.ripe = bed.crop.stage >= 4;
      }
    }
  }

  bedAt(x, y) {
    for (const bed of this.beds) {
      if (x >= bed.x && x <= bed.x + bed.w && y >= bed.y && y <= bed.y + bed.h) return bed;
    }
    return null;
  }

  plant(bed, type) {
    if (bed.weed) { this.lastEvent = 'Clear the weeds first'; return { ok: false, why: 'weed' }; }
    if (bed.crop) return { ok: false, why: 'occupied' };
    if (this.seeds[type] <= 0) { this.lastEvent = 'No ' + CROPS[type].name + ' seeds left'; return { ok: false, why: 'seeds' }; }
    this.seeds[type] -= 1;
    bed.crop = newPlant(type);
    bed.weed = null;
    this.plantings += 1;
    this.lastEvent = CROPS[type].name + ' planted';
    return { ok: true };
  }

  water(bed) {
    if (bed.moisture >= 97) { this.lastEvent = 'The soil is already soaked'; return { ok: false, why: 'wet' }; }
    bed.moisture = Math.min(100, bed.moisture + 58);
    bed.dew = 1;
    this.waterUses += 1;
    this.miraWatering = 1;
    this.lastEvent = 'Watered · soil ' + Math.round(bed.moisture) + '%';
    return { ok: true };
  }

  harvestBed(bed) {
    if (!bed.crop || !bed.crop.ripe) return { ok: false, why: 'unripe' };
    const type = bed.crop.type;
    const value = harvestValue(type, this.season.id);
    this.harvest[type] += 1;
    this.coins += value;
    this.totalCoins += value;
    this.totalHarvested += 1;
    bed.crop = null;
    bed.moisture = Math.max(10, bed.moisture - 8);
    this.lastEvent = CROPS[type].name + ' harvested · +' + value + 'c';
    return { ok: true, type, value };
  }

  clearWeed(bed) {
    if (!bed.weed) return { ok: false };
    bed.weed = null;
    this.weedsCleared += 1;
    this.lastEvent = 'Weeds cleared';
    return { ok: true };
  }

  buySeeds() {
    const type = CROP_LIST.find((t) => this.seeds[t] === 0) || CROP_LIST[0];
    return this.buySeedsOf(type);
  }

  buySeedsOf(type) {
    if (this.coins < 4) { this.lastEvent = 'Not enough coins'; return { ok: false }; }
    this.coins -= 4;
    this.seeds[type] += 3;
    this.lastEvent = 'Bought 3 ' + CROPS[type].name + ' seeds';
    return { ok: true };
  }

  craftLantern() {
    if (this.lantern) return { ok: false, why: 'have' };
    if (this.totalHarvested < LANTERN_COST) { this.lastEvent = 'Harvest ' + LANTERN_COST + ' crops first'; return { ok: false, why: 'crops' }; }
    this.lantern = true;
    this.lastEvent = 'Lantern crafted · snails keep away';
    return { ok: true };
  }

  /** End the day: night falls, snails come. Damage lands at dawn. */
  beginNight() {
    this.nightsSurvived += 1;
    this.snails = [];
    const count = this.lantern ? 0 : this.rng.int(2, 3);
    const candidates = this.beds.filter((b) => b.crop && stageOf(b.crop) > 0);
    for (let i = 0; i < count && candidates.length > 0; i++) {
      const bed = this.rng.pick(candidates);
      this.snails.push({
        bed,
        x: bed.x + this.rng.range(0.2, 0.8) * bed.w,
        y: bed.y + this.rng.range(0.35, 0.8) * bed.h,
        tx: bed.x + bed.w / 2,
        ty: bed.y + bed.h / 2,
        taken: false,
        phase: this.rng.range(0, 6.28),
        trail: [],
      });
    }
    this.lanternLitTonight = this.lantern;
    return this.snails;
  }

  repelSnail(snail) {
    if (!snail || snail.taken) return false;
    snail.taken = true;
    this.snailsRepelled += 1;
    this.lastEvent = 'Snail chased off';
    return true;
  }

  /** Dawn: snails that stayed bite, crops grow, soil dries, weather rolls in. */
  dawn() {
    const summary = { bitten: 0, grown: 0, ripened: 0, watered: 0, repelled: this.snailsRepelled, weeds: 0, rain: false, day: this.day, season: this.season.id };

    for (const snail of this.snails || []) {
      if (snail.taken) continue;
      const bed = snail.bed;
      if (bed.crop && stageOf(bed.crop) > 0) {
        bitePlant(bed.crop);
        summary.bitten += 1;
      }
    }

    const factor = this.season.id === 'spring' ? 1.15 : (this.season.id === 'summer' ? 1.05 : 1.0);
    for (const bed of this.beds) {
      if (bed.crop) {
        const before = stageOf(bed.crop);
        const res = advancePlant(bed.crop, bed.moisture, factor);
        if (res.stage > before) summary.grown += 1;
        if (bed.crop.ripe && before < 4) summary.ripened += 1;
      }
      bed.moisture = Math.max(0, bed.moisture - this.season.dry);
      bed.dew = 0.4;
      if (bed.weed) bed.weed.age = (bed.weed.age || 0) + 1;
    }

    this.day += 1;
    const s = this.season;
    this.weather = this.tomorrow;
    this.tomorrow = this.rollWeather(this.day + 1);

    if (this.weather.rain) {
      summary.rain = true;
      for (const bed of this.beds) bed.moisture = Math.max(bed.moisture, 92);
    }

    for (const bed of this.beds) {
      if (!bed.crop && !bed.weed && this.rng.chance(0.16)) {
        bed.weed = { name: this.rng.pick(WEED_NAMES), age: 0 };
        summary.weeds += 1;
      }
    }

    if (this.dayInSeason === 1 && this.day <= TOTAL_DAYS) {
      for (const t of CROP_LIST) this.seeds[t] += 2;
      summary.seasonTurn = true;
    }

    this.snails = [];
    this.daySummary = summary;
    this.lastEvent = summary.rain ? 'Rain waters every bed' : 'A new morning';
    return summary;
  }

  /** Season-end festival check at Day 15. */
  festival() {
    return {
      win: this.goalMet,
      harvested: this.totalHarvested,
      goal: HARVEST_GOAL,
      coins: this.totalCoins,
      variety: CROP_LIST.filter((t) => this.harvest[t] > 0).length,
      nights: this.nightsSurvived,
      snails: this.snailsRepelled,
      weeds: this.weedsCleared,
      varietyBonus: CROP_LIST.every((t) => this.harvest[t] > 0),
    };
  }
}

export { BEDS, CROPS, CROP_LIST, SEASONS, TOTAL_DAYS, HARVEST_GOAL, LANTERN_COST, cropValue };
