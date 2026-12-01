// KEBUN SENJA — game loop, day/season state machine and ?shot= staging.

import { VIEW, CROPS, CROP_LIST, MAX_STAGE, HARVEST_GOAL, LANTERN_COST, TOTAL_DAYS, seasonOf } from './config.js';
import { World } from './world.js';
import { Input } from './input.js';
import { Sound } from './audio.js';
import { applyShot } from './shots.js';
import * as R from './render.js';
import { stageOf } from './plants.js';

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    const params = new URLSearchParams(location.search);
    const seed = Number(params.get('seed') || 1) || 1;
    const shot = params.get('shot');

    this.world = new World(seed);
    this.sound = new Sound();
    this.ui = { seed: 'lobak', tool: 'seed', watering: false, hoverBed: null };
    this.mira = { x: 640, y: 644, facing: 1, watering: 0, moving: false, speed: 250 };
    this.mode = 'title';
    this.paused = false;
    this.time = 0;
    this.last = 0;
    this.stats = null;
    this.shot = null;
    this.shotFrozen = false;
    this.stagedNight = false;
    this.dawnTimer = 0;
    this.dawnSummary = null;

    this.input = new Input(this);
    this.resize();
    window.addEventListener('resize', () => this.resize());

    if (shot) applyShot(this, shot);
    if (shot === 'night') this.stagedNight = true;

    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(VIEW.w * dpr);
    this.canvas.height = Math.round(VIEW.h * dpr);
    this.dpr = dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  beginRun() {
    this.sound.ensure();
    this.mode = 'play';
    this.world = new World(this.world.seed);
    this.mira = { x: 640, y: 644, facing: 1, watering: 0, moving: false, speed: 250 };
    this.ui = { seed: 'lobak', tool: 'seed', watering: false, hoverBed: null };
    this.paused = false;
    this.stats = null;
    this.dawnSummary = null;
    this.world.lastEvent = 'Day 1 · Spring. Plant a seed.';
    this.world.eventTime = this.time;
  }

  restart() {
    this.beginRun();
  }

  selectSeed(type) {
    if (!CROPS[type]) return;
    this.ui.seed = type;
    this.ui.tool = 'seed';
    this.world.lastEvent = 'Seed: ' + CROPS[type].name;
    this.world.eventTime = this.time;
  }

  togglePause() {
    if (this.mode !== 'play') return;
    this.paused = !this.paused;
  }

  toggleMute() {
    const m = this.sound.toggleMute();
    this.world.lastEvent = m ? 'Sound muted' : 'Sound on';
    this.world.eventTime = this.time;
  }

  craftLantern() {
    if (this.mode !== 'play') return;
    const res = this.world.craftLantern();
    this.world.eventTime = this.time;
    if (res.ok) this.sound.harvest(); else this.sound.error();
  }

  frontBed() {
    const mx = this.mira.x, my = this.mira.y - 40;
    let best = null, bestD = Infinity;
    for (const bed of this.world.beds) {
      const dx = Math.abs(mx - (bed.x + bed.w / 2));
      const dy = Math.abs(my - (bed.y + bed.h / 2));
      const d = dx * 0.7 + dy;
      if (dx < bed.w / 2 + 60 && dy < bed.h / 2 + 70 && d < bestD) { bestD = d; best = bed; }
    }
    return best;
  }

  waterFront() {
    if (this.mode !== 'play' || this.paused) return;
    const bed = this.frontBed();
    this.ui.tool = 'can';
    if (!bed) { this.sound.error(); return; }
    this.doWater(bed);
  }

  doWater(bed) {
    const res = this.world.water(bed);
    this.world.eventTime = this.time;
    this.ui.watering = true;
    this.mira.watering = 1;
    if (res.ok) this.sound.water(); else this.sound.error();
  }

  clickAt(x, y) {
    if (this.paused) return;
    const bed = this.world.bedAt(x, y);
    if (!bed) return;
    if (bed.weed) {
      this.world.clearWeed(bed);
      this.world.eventTime = this.time;
      this.sound.weed();
      return;
    }
    if (bed.crop && stageOf(bed.crop) >= MAX_STAGE) {
      const res = this.world.harvestBed(bed);
      this.world.eventTime = this.time;
      if (res.ok) { this.sound.harvest(); this.ui.watering = false; }
      return;
    }
    if (this.ui.tool === 'can' || this.ui.watering) {
      this.doWater(bed);
      return;
    }
    if (!bed.crop) {
      const res = this.world.plant(bed, this.ui.seed);
      this.world.eventTime = this.time;
      if (res.ok) { this.sound.plant(); this.mira.watering = 0.6; } else this.sound.error();
      return;
    }
    this.doWater(bed);
  }

  endDay() {
    if (this.mode !== 'play' || this.paused) return;
    const world = this.world;
    if (world.day >= TOTAL_DAYS) {
      this.stats = world.festival();
      this.mode = 'end';
      this.sound.day();
      return;
    }
    world.beginNight();
    this.mode = 'night';
    this.nightTime = 0;
    this.sound.day();
  }

  finishNight() {
    const world = this.world;
    const summary = world.dawn();
    this.dawnSummary = summary;
    this.dawnTimer = 3.2;
    this.mode = 'play';
    this.stagedNight = false;
    this.world.eventTime = this.time;
    if (world.day > TOTAL_DAYS - 1 && world.day === TOTAL_DAYS) {
      // last morning still plays; festival screen arrives when the day ends
    }
    this.sound.day();
  }

  update(dt) {
    this.time += dt;
    const world = this.world;
    if (this.mode === 'play' && !this.paused) {
      const ax = this.input.axis();
      const speed = this.mira.speed;
      let nx = this.mira.x + ax.x * speed * dt;
      let ny = this.mira.y + ax.y * speed * 0.62 * dt;
      nx = Math.max(120, Math.min(VIEW.w - 120, nx));
      ny = Math.max(602, Math.min(648, ny));
      this.mira.moving = ax.x !== 0 || ax.y !== 0;
      if (ax.x !== 0) this.mira.facing = ax.x > 0 ? 1 : -1;
      this.mira.x = nx;
      this.mira.y = ny;

      if (this.input.pointer.inside) {
        const hover = world.bedAt(this.input.pointer.x, this.input.pointer.y);
        this.ui.hoverBed = hover;
        if (hover) {
          const near = Math.abs(this.mira.x - (hover.x + hover.w / 2)) < hover.w / 2 + 80;
          if (near) this.mira.facing = this.mira.x < hover.x + hover.w / 2 ? 1 : -1;
        }
      }
    }

    this.mira.watering = Math.max(0, this.mira.watering - dt * 1.5);
    if (this.ui.watering) {
      this.ui.wateringTimer = (this.ui.wateringTimer || 0) + dt;
      if (this.ui.wateringTimer > 0.7) { this.ui.watering = false; this.ui.wateringTimer = 0; }
    }
    for (const bed of world.beds) bed.dew = Math.max(0, bed.dew - dt * 0.35);

    if (this.dawnTimer > 0) this.dawnTimer -= dt;
    if (this.mode === 'night') {
      this.nightTime = (this.nightTime || 0) + dt;
      if (this.nightTime > 3.4) this.finishNight();
    }
  }

  draw() {
    const ctx = this.ctx;
    const t = this.time;
    const world = this.world;
    const night = this.mode === 'night' || (this.shot === 'night' && this.stagedNight) || this.shot === 'night';
    const scene = night ? 'night' : (this.shot === 'start' ? 'dusk' : 'day');

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    R.drawSky(ctx, scene, world);
    R.drawGround(ctx, scene, world);

    const hover = this.ui.hoverBed;
    for (const bed of world.beds) R.drawBed(ctx, bed, world, scene, this.mode === 'play' && hover === bed);
    R.drawBedStageLabels(ctx, world);

    if (night) {
      R.drawMira(ctx, this.mira, world, scene, t);
      R.drawNightOverlay(ctx, world, t);
    } else {
      if (this.mode === 'play' && hover) R.drawHoverHint(ctx, hover, this.ui);
      R.drawMira(ctx, this.mira, world, scene, t);
    }

    R.drawVignette(ctx);

    if (this.mode !== 'title') {
      R.drawHUD(ctx, world, this.ui, t);
      if (this.dawnTimer > 0) R.drawDawnSummary(ctx, this.dawnSummary, Math.min(1, this.dawnTimer));
    }
    if (this.mode === 'title') R.drawTitle(ctx, world, t);
    if (this.mode === 'end') R.drawEnd(ctx, world, this.stats || world.festival(), t);
    if (this.paused) R.drawPause(ctx);
    ctx.restore();
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (!this.shotFrozen) this.update(dt);
    else this.time += dt;
    this.draw();
    requestAnimationFrame((t) => this.frame(t));
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__kebun = game;
