// Keyboard and mouse: move Mira, pick seeds, water, plant, harvest, end the day.

import { CROP_LIST } from './config.js';

export class Input {
  constructor(game) {
    this.game = game;
    this.keys = new Set();
    this.pointer = { x: -1, y: -1, inside: false };
    this.bind();
  }

  bind() {
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    const canvas = this.game.canvas;
    canvas.addEventListener('mousemove', (e) => this.onMove(e));
    canvas.addEventListener('mouseleave', () => { this.pointer.inside = false; });
    canvas.addEventListener('mousedown', (e) => { if (e.button === 0) this.onClick(e); });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  onMove(e) {
    const rect = this.game.canvas.getBoundingClientRect();
    const scaleX = this.game.canvas.width / Math.max(1, rect.width);
    const scaleY = this.game.canvas.height / Math.max(1, rect.height);
    this.pointer.x = (e.clientX - rect.left) * scaleX;
    this.pointer.y = (e.clientY - rect.top) * scaleY;
    this.pointer.inside = true;
  }

  onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
    if (e.repeat) { this.keys.add(key); return; }
    this.keys.add(key);

    const g = this.game;
    if (key >= '1' && key <= '4') { g.selectSeed(CROP_LIST[Number(key) - 1]); return; }
    if (key === 'q') { g.waterFront(); return; }
    if (key === 'p') { g.togglePause(); return; }
    if (key === 'm') { g.toggleMute(); return; }
    if (key === 'l') { g.craftLantern(); return; }
    if (key === 'e') { g.endDay(); return; }
    if (key === 'r' && g.mode === 'end') { g.restart(); return; }
    if (key === ' ' || key === 'enter') {
      if (g.mode === 'title') g.beginRun();
      else if (g.mode === 'play') g.endDay();
      else if (g.mode === 'end') g.restart();
    }
  }

  onClick(e) {
    const g = this.game;
    this.onMove(e);
    if (g.mode === 'title') { g.beginRun(); return; }
    if (g.mode === 'end') { g.restart(); return; }
    g.clickAt(this.pointer.x, this.pointer.y);
  }

  axis() {
    const k = this.keys;
    let x = 0, y = 0;
    if (k.has('a') || k.has('arrowleft')) x -= 1;
    if (k.has('d') || k.has('arrowright')) x += 1;
    if (k.has('w') || k.has('arrowup')) y -= 1;
    if (k.has('s') || k.has('arrowdown')) y += 1;
    return { x, y };
  }
}
