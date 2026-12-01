// All canvas drawing for KEBUN SENJA: sky, terraces, beds, plants by stage, Mira, HUD and screens.

import {
  VIEW, PALETTE, CROPS, CROP_LIST, SEASONS, STAGE_NAMES, MAX_STAGE, HARVEST_GOAL,
  DAYS_PER_SEASON, TOTAL_DAYS, LANTERN_COST, BEDS, seasonOf, dayInSeason,
} from './config.js';
import { stageOf, growthPercent } from './plants.js';

const P = PALETTE;
const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function lerp(a, b, t) { return a + (b - a) * t; }

function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1), [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

function shadowText(ctx, text, x, y, color = P.cream, size = 16, weight = '700', align = 'left', family = FONT) {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.fillStyle = 'rgba(24,14,26,0.55)';
  ctx.fillText(text, x + 1.5, y + 1.5);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

// ---------------------------------------------------------------- sky & land

export function drawSky(ctx, scene, world) {
  const night = scene === 'night';
  const dusk = scene === 'dusk';
  const sky = night
    ? ['#1b1733', '#2b2147', '#3b2b52']
    : dusk
      ? ['#f4c08e', '#e08f72', '#7d5570']
      : [world.season.sky[0], world.season.sky[1], world.season.sky[2]];

  const grad = ctx.createLinearGradient(0, 0, 0, 520);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(0.55, sky[1]);
  grad.addColorStop(1, sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, 520);

  if (night) {
    for (let i = 0; i < 90; i++) {
      const x = (i * 197.3) % VIEW.w;
      const y = ((i * 91.7) % 300) + 10;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + (world.time || 0) * 0.4));
      ctx.fillStyle = `rgba(247,234,210,${0.18 + tw * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, y, i % 9 === 0 ? 1.9 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    const mg = ctx.createRadialGradient(1030, 128, 8, 1030, 128, 110);
    mg.addColorStop(0, 'rgba(250,240,206,0.95)');
    mg.addColorStop(0.45, 'rgba(240,226,182,0.28)');
    mg.addColorStop(1, 'rgba(240,226,182,0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(1030, 128, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath(); ctx.arc(1030, 128, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(206,192,166,0.45)';
    ctx.beginPath(); ctx.arc(1018, 118, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1042, 140, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    const sx = dusk ? 980 : 1042, sy = dusk ? 262 : 196;
    const sg = ctx.createRadialGradient(sx, sy, 10, sx, sy, 190);
    sg.addColorStop(0, 'rgba(255,246,208,0.95)');
    sg.addColorStop(0.25, 'rgba(255,226,160,0.5)');
    sg.addColorStop(1, 'rgba(255,206,140,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sy, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff6d4';
    ctx.beginPath(); ctx.arc(sx, sy, dusk ? 46 : 40, 0, Math.PI * 2); ctx.fill();
  }

  // distant hills
  const far = night ? '#2c2740' : mix(world.season.hillFar, '#f6cfa8', 0.25);
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, 350);
  ctx.bezierCurveTo(180, 250, 330, 318, 470, 292);
  ctx.bezierCurveTo(620, 262, 720, 330, 860, 300);
  ctx.bezierCurveTo(1000, 268, 1130, 330, 1280, 286);
  ctx.lineTo(1280, 560); ctx.lineTo(0, 560); ctx.closePath();
  ctx.fill();

  const mid = night ? '#241f34' : world.season.hill;
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.moveTo(0, 408);
  ctx.bezierCurveTo(210, 340, 360, 396, 520, 372);
  ctx.bezierCurveTo(700, 344, 820, 404, 980, 378);
  ctx.bezierCurveTo(1110, 356, 1200, 392, 1280, 370);
  ctx.lineTo(1280, 600); ctx.lineTo(0, 600); ctx.closePath();
  ctx.fill();

  // tree line silhouettes
  ctx.fillStyle = night ? '#1d1a2c' : mix(world.season.grassDark, '#4b5d3c', 0.35);
  for (let i = 0; i < 16; i++) {
    const x = 20 + i * 82 + (i % 3) * 11;
    const h = 26 + ((i * 37) % 34);
    const y = 402 - ((i * 23) % 22);
    ctx.beginPath();
    ctx.ellipse(x, y, 26, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawGround(ctx, scene, world) {
  const night = scene === 'night';
  const g = ctx.createLinearGradient(0, 360, 0, VIEW.h);
  g.addColorStop(0, night ? '#2f3b32' : world.season.grass);
  g.addColorStop(0.5, night ? '#27332b' : world.season.grassDark);
  g.addColorStop(1, night ? '#1d2823' : mix(world.season.grassDark, '#3f5236', 0.55));
  ctx.fillStyle = g;
  ctx.fillRect(0, 356, VIEW.w, VIEW.h - 356);

  // terrace bands
  for (let i = 0; i < 4; i++) {
    const y = 196 + i * 118;
    ctx.strokeStyle = night ? 'rgba(120,134,110,0.16)' : 'rgba(255,238,204,0.20)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y - 14, 700, y + 12, VIEW.w, y - 6);
    ctx.stroke();
  }

  // stone path in front of the beds
  ctx.fillStyle = night ? 'rgba(122,126,110,0.22)' : 'rgba(214,190,156,0.30)';
  ctx.beginPath();
  ctx.moveTo(210, 588);
  ctx.quadraticCurveTo(640, 606, 1066, 586);
  ctx.lineTo(1066, 620);
  ctx.quadraticCurveTo(640, 642, 210, 620);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,52,42,0.18)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(250 + i * 92, 592);
    ctx.lineTo(244 + i * 92, 614);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- beds & plants

export function drawBed(ctx, bed, world, scene, hovered) {
  const night = scene === 'night';
  const wet = bed.moisture / 100;
  const soilTop = mix(P.soil, P.soilDark, wet * 0.8);
  const soilBot = mix(P.soilDark, '#4a2c1d', wet * 0.7);

  ctx.save();
  ctx.shadowColor = 'rgba(30,18,20,0.28)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  rr(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 16);
  ctx.fillStyle = night ? '#4a4438' : '#a38a6c';
  ctx.fill();
  ctx.restore();

  const g = ctx.createLinearGradient(bed.x, bed.y, bed.x, bed.y + bed.h);
  g.addColorStop(0, soilTop);
  g.addColorStop(1, soilBot);
  rr(ctx, bed.x, bed.y, bed.w, bed.h, 13);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.save();
  rr(ctx, bed.x, bed.y, bed.w, bed.h, 13);
  ctx.clip();
  ctx.strokeStyle = 'rgba(43,24,18,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const fy = bed.y + 18 + i * 19;
    ctx.beginPath();
    ctx.moveTo(bed.x + 8, fy);
    ctx.bezierCurveTo(bed.x + bed.w * 0.35, fy - 4, bed.x + bed.w * 0.65, fy + 4, bed.x + bed.w - 8, fy);
    ctx.stroke();
  }
  if (bed.weed) {
    ctx.fillStyle = 'rgba(70,96,52,0.16)';
    ctx.beginPath(); ctx.ellipse(bed.x + bed.w * 0.28, bed.y + bed.h * 0.55, 42, 24, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  if (bed.weed) drawWeed(ctx, bed);
  if (bed.crop) drawPlant(ctx, bed, world, night);

  // moisture meter
  const mw = 58, mh = 7, mx = bed.x + bed.w - mw - 10, my = bed.y + bed.h - 15;
  rr(ctx, mx, my, mw, mh, 3.5);
  ctx.fillStyle = 'rgba(30,18,20,0.42)';
  ctx.fill();
  const fill = Math.max(0.03, bed.moisture / 100);
  rr(ctx, mx + 1, my + 1, (mw - 2) * fill, mh - 2, 3);
  ctx.fillStyle = bed.moisture > 55 ? '#7fc6d6' : bed.moisture > 22 ? '#c8b06a' : '#b06a4e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,244,222,0.5)';
  ctx.lineWidth = 1;
  rr(ctx, mx, my, mw, mh, 3.5);
  ctx.stroke();

  // tiny soil tag with crop name
  if (bed.crop) {
    const label = CROPS[bed.crop.type].name;
    ctx.font = `600 10px ${FONT}`;
    const tw = ctx.measureText(label).width;
    rr(ctx, bed.x + 8, bed.y + 7, tw + 14, 16, 5);
    ctx.fillStyle = night ? 'rgba(20,16,28,0.62)' : 'rgba(48,28,24,0.42)';
    ctx.fill();
    ctx.fillStyle = night ? '#d9d2b8' : '#f3e2c6';
    ctx.textAlign = 'left';
    ctx.fillText(label, bed.x + 15, bed.y + 19);
  }

  if (hovered) {
    rr(ctx, bed.x - 4, bed.y - 4, bed.w + 8, bed.h + 8, 16);
    ctx.strokeStyle = 'rgba(255,230,168,0.9)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawWeed(ctx, bed) {
  const cx = bed.x + bed.w * 0.3, cy = bed.y + bed.h * 0.62;
  ctx.strokeStyle = '#6f8f4e';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = 14 + (i % 3) * 6;
    ctx.beginPath();
    ctx.moveTo(cx + i * 3, cy);
    ctx.quadraticCurveTo(cx + i * 3 + Math.cos(a) * len * 0.6, cy + Math.sin(a) * len * 0.7, cx + i * 3 + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.stroke();
    ctx.fillStyle = '#8aa865';
    ctx.beginPath();
    ctx.ellipse(cx + i * 3 + Math.cos(a) * len, cy + Math.sin(a) * len, 5, 3, a, 0, Math.PI * 2);
    ctx.fill();
  }
}

function leaf(ctx, x, y, len, ang, color, dark) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len * 0.5, 0, len * 0.52, len * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.9, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPlant(ctx, bed, world, night) {
  const plant = bed.crop;
  const crop = CROPS[plant.type];
  const stage = stageOf(plant);
  const cx = bed.x + bed.w / 2;
  const baseY = bed.y + bed.h * 0.72;
  const dim = night ? 0.72 : 1;
  ctx.save();
  ctx.globalAlpha = dim;

  if (stage === 0) {
    // seeded mound: three small seeds and a sprouting dot
    ctx.fillStyle = mix(P.soilDark, '#3b2418', 0.4);
    ctx.beginPath(); ctx.ellipse(cx, baseY + 6, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(cx + i * 8, baseY + 2 + (i === 0 ? -3 : 0), 2.6, 3.4, i * 0.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = '#e7dcc2'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx, baseY + 2); ctx.lineTo(cx, baseY - 5); ctx.stroke();
    ctx.restore();
    return;
  }

  // stem
  const stemH = 10 + stage * 7;
  ctx.strokeStyle = crop.leafDeep;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY + 4);
  ctx.quadraticCurveTo(cx + 3, baseY - stemH * 0.5, cx, baseY - stemH);
  ctx.stroke();

  if (stage === 1) {
    leaf(ctx, cx - 1, baseY - stemH + 2, 15, -2.5, crop.leaf, crop.leafDeep);
    leaf(ctx, cx + 1, baseY - stemH + 1, 15, -0.6, crop.leaf, crop.leafDeep);
    leaf(ctx, cx, baseY - stemH * 0.6, 11, -1.8, mix(crop.leaf, '#ffffff', 0.15), crop.leafDeep);
  } else if (stage === 2) {
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + (i / (n - 1)) * Math.PI;
      leaf(ctx, cx, baseY - 8, 16 + (i % 3) * 3, a * 0.72, i % 2 ? crop.leaf : mix(crop.leaf, '#ffffff', 0.12), crop.leafDeep);
    }
    leaf(ctx, cx, baseY - stemH, 13, -1.57, crop.leaf, crop.leafDeep);
    leaf(ctx, cx - 2, baseY - stemH + 2, 12, -2.2, mix(crop.leaf, '#ffffff', 0.2), crop.leafDeep);
  } else if (stage === 3) {
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI;
      leaf(ctx, cx, baseY - 9, 17 + (i % 3) * 3, a * 0.7, i % 2 ? crop.leaf : mix(crop.leaf, '#ffffff', 0.12), crop.leafDeep);
    }
    for (let i = 0; i < 4; i++) {
      const fx = cx - 16 + i * 11;
      const fy = baseY - stemH - 4 + (i % 2) * 5;
      ctx.fillStyle = crop.bloom;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 2.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8b04a';
      ctx.beginPath(); ctx.arc(fx, fy, 2.1, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // ripe: full bush plus crop-specific produce
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI + (i / 8) * Math.PI;
      leaf(ctx, cx, baseY - 9, 18 + (i % 3) * 3, a * 0.72, i % 2 ? crop.leaf : mix(crop.leaf, '#ffffff', 0.1), crop.leafDeep);
    }
    if (plant.type === 'lobak') {
      ctx.fillStyle = '#f4e3d2';
      ctx.beginPath(); ctx.ellipse(cx, baseY + 2, 13, 10, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.ellipse(cx, baseY + 5, 13, 6, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(cx - 9, baseY + 1); ctx.lineTo(cx - 3, baseY + 3); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        leaf(ctx, cx, baseY - 6, 15 + (i % 2) * 4, -Math.PI + (i / 4) * Math.PI * 0.9 + 0.1, crop.leaf, crop.leafDeep);
      }
    } else if (plant.type === 'tomat') {
      ctx.strokeStyle = '#c9a35a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 14, baseY - 46); ctx.lineTo(cx + 12, baseY - 8); ctx.stroke();
      const spots = [[-13, -28], [6, -34], [-2, -16], [15, -20]];
      for (const [dx, dy] of spots) {
        const g = ctx.createRadialGradient(cx + dx - 2, baseY + dy - 2, 1, cx + dx, baseY + dy, 8);
        g.addColorStop(0, '#f08a6c');
        g.addColorStop(1, '#c43e30');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx + dx, baseY + dy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7fae63'; ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          ctx.moveTo(cx + dx, baseY + dy - 6);
          ctx.lineTo(cx + dx + Math.cos(a) * 4, baseY + dy - 6 + Math.sin(a) * 3);
        }
        ctx.stroke();
      }
    } else if (plant.type === 'labu') {
      const g = ctx.createRadialGradient(cx - 8, baseY - 10, 4, cx, baseY, 26);
      g.addColorStop(0, '#f6b25e');
      g.addColorStop(1, '#cf6f2c');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx + 6, baseY + 2, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(160,84,32,0.55)'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.ellipse(cx + 6 + i * 8, baseY + 2, 4, 15, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = '#6d8a48';
      ctx.beginPath(); ctx.ellipse(cx + 6, baseY - 15, 6, 4, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6d8a48'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(cx + 6, baseY - 16); ctx.quadraticCurveTo(cx + 10, baseY - 26, cx + 18, baseY - 28); ctx.stroke();
    } else {
      const g = ctx.createRadialGradient(cx - 6, baseY - 12, 4, cx, baseY, 24);
      g.addColorStop(0, '#f4f1d4');
      g.addColorStop(1, '#c9c9a0');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, baseY, 20, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,150,100,0.6)'; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * 7, baseY - 15);
        ctx.quadraticCurveTo(cx + i * 9, baseY, cx + i * 7, baseY + 15);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(cx - 7, baseY - 7, 5, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Mira & props

export function drawMira(ctx, mira, world, scene, t) {
  const { x, y } = mira;
  const face = mira.facing >= 0 ? 1 : -1;
  const bob = Math.sin(t * 2.2) * (mira.moving ? 2.4 : 0.8);
  const water = mira.watering || 0;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(face, 1);

  // shadow
  ctx.fillStyle = 'rgba(24,16,22,0.28)';
  ctx.beginPath(); ctx.ellipse(0, 4, 26, 7, 0, 0, Math.PI * 2); ctx.fill();

  // legs & boots
  ctx.strokeStyle = '#4a3b52'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(-8, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(7, -18); ctx.lineTo(9, -2); ctx.stroke();
  ctx.fillStyle = '#6b4a34';
  rr(ctx, -15, -5, 12, 7, 3); ctx.fill();
  rr(ctx, 3, -5, 12, 7, 3); ctx.fill();

  // skirt / apron
  ctx.fillStyle = '#b8695f';
  ctx.beginPath();
  ctx.moveTo(-13, -44); ctx.lineTo(14, -44); ctx.lineTo(19, -16); ctx.lineTo(-18, -16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(247,234,210,0.86)';
  ctx.beginPath();
  ctx.moveTo(-9, -44); ctx.lineTo(10, -44); ctx.lineTo(13, -20); ctx.lineTo(-12, -20);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,110,90,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(11, -30); ctx.stroke();

  // torso
  ctx.fillStyle = '#7d9a63';
  rr(ctx, -12, -68, 25, 27, 8); ctx.fill();
  ctx.fillStyle = '#6a8554';
  rr(ctx, -12, -68, 25, 8, 6); ctx.fill();

  // neck + head
  ctx.fillStyle = '#e7b18a';
  rr(ctx, -4, -74, 9, 8, 3); ctx.fill();
  ctx.beginPath(); ctx.arc(1, -84, 12.5, 0, Math.PI * 2); ctx.fill();

  // hair
  ctx.fillStyle = '#3b2a33';
  ctx.beginPath(); ctx.arc(0, -86, 13, Math.PI * 0.92, Math.PI * 2.02); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-11, -79, 4, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  // eye + smile
  ctx.fillStyle = '#3a2b2f';
  ctx.beginPath(); ctx.arc(7, -84, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a5654f'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(6, -79, 3, 0.15, Math.PI * 0.85); ctx.stroke();
  // straw hat
  ctx.fillStyle = '#e9c074';
  ctx.beginPath(); ctx.ellipse(1, -94, 22, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0cf8a';
  ctx.beginPath(); ctx.ellipse(1, -99, 12, 8, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c07a55';
  rr(ctx, -10, -99, 22, 3.6, 1.8); ctx.fill();

  // arm holding the can
  ctx.strokeStyle = '#e7b18a'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -62); ctx.quadraticCurveTo(22, -58, 27, -50); ctx.stroke();

  // watering can
  drawCan(ctx, 28, -48, water, t);

  ctx.restore();
}

export function drawCan(ctx, x, y, water, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(water > 0 ? -0.28 : 0.06);
  const body = ctx.createLinearGradient(-8, -12, 10, 10);
  body.addColorStop(0, '#9fc6c9');
  body.addColorStop(1, '#5f8f96');
  ctx.fillStyle = body;
  rr(ctx, -10, -9, 20, 19, 5); ctx.fill();
  ctx.strokeStyle = '#4d767d'; ctx.lineWidth = 1.6;
  rr(ctx, -10, -9, 20, 19, 5); ctx.stroke();
  // spout
  ctx.strokeStyle = '#6f9aa0'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(9, -3); ctx.quadraticCurveTo(19, -7, 24, -13); ctx.stroke();
  ctx.fillStyle = '#7fa8ad';
  ctx.beginPath(); ctx.ellipse(24, -14, 4.2, 3, -0.7, 0, Math.PI * 2); ctx.fill();
  // handle
  ctx.strokeStyle = '#4d767d'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(-2, -11, 6.5, Math.PI * 0.95, Math.PI * 1.95); ctx.stroke();
  // water
  if (water > 0) {
    ctx.fillStyle = 'rgba(140,206,222,0.85)';
    for (let i = 0; i < 6; i++) {
      const ph = (t * 2.4 + i * 0.4) % 1;
      const dx = 24 + ph * 14;
      const dy = -12 + ph * 22;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 1.6, 3.6, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSnail(ctx, snail, t) {
  if (snail.taken) return;
  const wob = Math.sin(t * 2 + snail.phase) * 2;
  const x = snail.x + wob, y = snail.y;
  // slime trail curling behind the snail
  ctx.strokeStyle = 'rgba(170,210,205,0.34)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 9);
  ctx.bezierCurveTo(x - 58, y + 2, x - 62, y + 20, x - 86, y + 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(215,240,232,0.30)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 30, y + 9);
  ctx.bezierCurveTo(x - 58, y + 2, x - 62, y + 20, x - 86, y + 12);
  ctx.stroke();
  ctx.fillStyle = '#c8b48a';
  ctx.beginPath(); ctx.ellipse(x, y + 2, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b07a4e';
  ctx.beginPath(); ctx.arc(x - 1, y - 1, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a36'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x - 1, y - 1, 5.4, 0.4, Math.PI * 1.8); ctx.stroke();
  ctx.strokeStyle = '#c8b48a'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 14, y - 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 7, y + 1); ctx.lineTo(x + 13, y + 4); ctx.stroke();
  ctx.fillStyle = '#3a2b2f';
  ctx.beginPath(); ctx.arc(x + 14, y - 5, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 13, y + 4, 1.2, 0, Math.PI * 2); ctx.fill();
}

export function drawLantern(ctx, x, y, t, big = false) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, big ? 150 : 70);
  glow.addColorStop(0, 'rgba(255,214,130,0.55)');
  glow.addColorStop(0.4, 'rgba(255,190,110,0.20)');
  glow.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, big ? 150 : 70, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4b3a2e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 24); ctx.stroke();
  ctx.fillStyle = '#f2c35a';
  rr(ctx, x - 7, y - 16, 14, 18, 3); ctx.fill();
  ctx.fillStyle = 'rgba(255,246,206,0.95)';
  rr(ctx, x - 4, y - 12, 8, 10, 2); ctx.fill();
  ctx.fillStyle = '#5a4432';
  rr(ctx, x - 8, y - 18, 16, 3, 1.5); ctx.fill();
  rr(ctx, x - 8, y + 2, 16, 3, 1.5); ctx.fill();
}

// ---------------------------------------------------------------- HUD

export function drawHUD(ctx, world, ui, t) {
  drawCalendar(ctx, world);
  drawSeedPanel(ctx, world, ui);
  drawHarvestPanel(ctx, world);
  drawHotbar(ctx, world, ui, t);
  drawEventToast(ctx, world, t);
  if (world.lantern) drawLanternBadge(ctx, world);
}

function panel(ctx, x, y, w, h, alpha = 0.82) {
  ctx.save();
  ctx.shadowColor = 'rgba(24,14,26,0.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = `rgba(43,29,42,${alpha})`;
  ctx.fill();
  ctx.restore();
  rr(ctx, x + 1, y + 1, w - 2, h - 2, 15);
  ctx.strokeStyle = 'rgba(247,234,210,0.20)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawCalendar(ctx, world) {
  const x = 250, y = 14, w = 780, h = 78;
  panel(ctx, x, y, w, h, 0.80);
  ctx.save();
  rr(ctx, x, y, w, h, 16); ctx.clip();
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, 'rgba(201,138,46,0.22)');
  g.addColorStop(1, 'rgba(201,111,122,0.12)');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  ctx.restore();

  // season name + blurb
  shadowText(ctx, world.season.name.toUpperCase(), x + 22, y + 30, P.gold, 19, '700', 'left', SERIF);
  ctx.font = `500 12px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.68)';
  ctx.textAlign = 'left';
  ctx.fillText(world.season.blurb, x + 22, y + 68);

  // calendar pips: 3 seasons x 5 days
  const startX = x + 150;
  for (let s = 0; s < SEASONS.length; s++) {
    const sx = startX + s * 152;
    const active = SEASONS[s].id === world.season.id;
    ctx.font = `700 11px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? P.gold : 'rgba(247,234,210,0.45)';
    ctx.fillText(SEASONS[s].name, sx, y + 26);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const px = sx + d * 21;
      const py = y + 42;
      const isToday = world.day === s * DAYS_PER_SEASON + d + 1;
      const past = world.day > s * DAYS_PER_SEASON + d + 1;
      ctx.beginPath(); ctx.arc(px + 6, py + 6, 7, 0, Math.PI * 2);
      if (isToday) {
        ctx.fillStyle = P.gold;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,246,214,0.9)'; ctx.lineWidth = 2; ctx.stroke();
      } else if (past) {
        ctx.fillStyle = 'rgba(247,234,210,0.36)';
        ctx.fill();
      } else {
        ctx.strokeStyle = 'rgba(247,234,210,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.font = `600 9px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = isToday ? '#3a2438' : 'rgba(247,234,210,0.5)';
      ctx.fillText(String(d + 1), px + 6, py + 9.5);
    }
  }

  // day + weather + festival countdown
  const rightX = x + w - 20;
  shadowText(ctx, 'DAY ' + world.day + '/' + TOTAL_DAYS, rightX, y + 28, P.cream, 17, '700', 'right', SERIF);
  const left = Math.max(0, TOTAL_DAYS - world.day);
  shadowText(ctx, left === 0 ? 'FESTIVAL TODAY' : left + ' days left', rightX, y + 49, left <= 2 ? P.gold : 'rgba(247,234,210,0.68)', 11.5, '600', 'right');

  // weather pill
  const wx = x + w - 216, wy = y + 20, ww = 96, wh = 40;
  rr(ctx, wx, wy, ww, wh, 12);
  ctx.fillStyle = 'rgba(247,234,210,0.10)'; ctx.fill();
  ctx.strokeStyle = 'rgba(247,234,210,0.20)'; ctx.lineWidth = 1; ctx.stroke();
  drawWeatherIcon(ctx, wx + 20, wy + 20, world.weather.id, 1);
  ctx.font = `600 10px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  ctx.fillText(world.weather.label, wx + 33, wy + 18);
  ctx.fillStyle = 'rgba(247,234,210,0.45)';
  ctx.fillText('besok ' + (world.tomorrow.rain ? 'hujan' : 'cerah'), wx + 33, wy + 31);
}

export function drawWeatherIcon(ctx, x, y, id, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (id === 'sun') {
    ctx.fillStyle = '#f6c95c';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f6c95c'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 12.5, Math.sin(a) * 12.5);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = id === 'rain' ? '#9fb2c4' : '#d8cbb4';
    ctx.beginPath();
    ctx.arc(-4, 1, 6, 0, Math.PI * 2);
    ctx.arc(4, -2, 7.5, 0, Math.PI * 2);
    ctx.arc(9, 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4, 1, 13, 6);
    if (id === 'rain') {
      ctx.strokeStyle = '#7fc6d6'; ctx.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-4 + i * 6, 9);
        ctx.lineTo(-6 + i * 6, 14);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawSeedPanel(ctx, world, ui) {
  const x = 24, y = 122, w = 200, h = 336;
  panel(ctx, x, y, w, h);
  shadowText(ctx, 'SEED POUCH', x + 16, y + 26, P.gold, 13, '700', 'left');
  ctx.font = `500 10px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.5)';
  ctx.textAlign = 'right';
  ctx.fillText('1–4 to pick', x + w - 14, y + 26);

  CROP_LIST.forEach((id, i) => {
    const crop = CROPS[id];
    const ry = y + 40 + i * 66;
    const selected = ui.seed === id;
    rr(ctx, x + 10, ry, w - 20, 58, 11);
    ctx.fillStyle = selected ? 'rgba(242,182,76,0.20)' : 'rgba(247,234,210,0.05)';
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = 'rgba(242,182,76,0.75)'; ctx.lineWidth = 1.6;
      rr(ctx, x + 10, ry, w - 20, 58, 11); ctx.stroke();
    }
    drawSeedIcon(ctx, x + 38, ry + 28, id, 1);
    ctx.textAlign = 'left';
    ctx.font = `700 13.5px ${FONT}`;
    ctx.fillStyle = selected ? P.cream : 'rgba(247,234,210,0.88)';
    ctx.fillText(crop.name, x + 62, ry + 23);
    ctx.font = `500 9.5px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.46)';
    ctx.fillText(crop.growthDays + ' day' + (crop.growthDays > 1 ? 's' : '') + ' · ' + crop.value + 'c', x + 62, ry + 37);
    ctx.font = `700 15px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = world.seeds[id] > 0 ? P.cream : 'rgba(201,111,122,0.85)';
    ctx.fillText('×' + world.seeds[id], x + w - 20, ry + 30);
    // seed count bar
    ctx.textAlign = 'left';
  });
  shadowText(ctx, 'Klik bed to plant', x + 16, y + h - 12, 'rgba(247,234,210,0.42)', 9.5, '500');
}

function drawSeedIcon(ctx, x, y, id, scale) {
  const crop = CROPS[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(20,14,20,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 9, 12, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath(); ctx.ellipse(-6, -2, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, -2, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.color;
  ctx.beginPath(); ctx.ellipse(0, 2, 5.2, 6.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(40,26,30,0.35)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(0, 7); ctx.stroke();
  ctx.restore();
}

function drawHarvestPanel(ctx, world) {
  const x = 1056, y = 122, w = 200, h = 336;
  panel(ctx, x, y, w, h);
  shadowText(ctx, 'HARVEST', x + 16, y + 26, P.gold, 13, '700', 'left');
  ctx.font = `500 10px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.5)';
  ctx.textAlign = 'right';
  ctx.fillText('basket', x + w - 14, y + 26);

  CROP_LIST.forEach((id, i) => {
    const crop = CROPS[id];
    const ry = y + 40 + i * 58;
    ctx.fillStyle = 'rgba(247,234,210,0.05)';
    rr(ctx, x + 10, ry, w - 20, 50, 10); ctx.fill();
    drawFruitIcon(ctx, x + 38, ry + 25, id);
    ctx.textAlign = 'left';
    ctx.font = `600 12.5px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.85)';
    ctx.fillText(crop.name, x + 60, ry + 22);
    ctx.font = `500 9px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.42)';
    ctx.fillText('+' + crop.value + 'c each', x + 60, ry + 35);
    ctx.textAlign = 'right';
    ctx.font = `700 16px ${FONT}`;
    ctx.fillStyle = world.harvest[id] > 0 ? P.gold : 'rgba(247,234,210,0.28)';
    ctx.fillText(String(world.harvest[id]), x + w - 20, ry + 32);
  });

  const by = y + h - 46;
  rr(ctx, x + 12, by, w - 24, 34, 10);
  ctx.fillStyle = 'rgba(242,182,76,0.14)'; ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.34)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `600 10px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.55)';
  ctx.fillText('COINS', x + 24, by + 21);
  ctx.textAlign = 'right';
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = P.gold;
  ctx.fillText(world.coins + 'c', x + w - 24, by + 22);

  // goal progress
  const gy = y + h - 8;
  ctx.font = `600 9.5px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,210,0.5)';
  ctx.fillText('FESTIVAL GOAL', x + 16, gy + 2);
  ctx.textAlign = 'right';
  ctx.fillStyle = world.harvested >= HARVEST_GOAL ? P.gold : 'rgba(247,234,210,0.7)';
  ctx.fillText(world.harvested + ' / ' + HARVEST_GOAL, x + w - 16, gy + 2);
}

function drawFruitIcon(ctx, x, y, id) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'lobak') {
    ctx.fillStyle = '#f4e3d2';
    ctx.beginPath(); ctx.moveTo(-7, -3); ctx.quadraticCurveTo(0, 14, 7, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d47b88';
    ctx.beginPath(); ctx.ellipse(0, -3, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7d9a63'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, -12); ctx.stroke();
  } else if (id === 'tomat') {
    ctx.fillStyle = '#d9503f';
    ctx.beginPath(); ctx.arc(0, 1, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7fae63';
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.ellipse(Math.cos(a) * 3, -7 + Math.sin(a) * 2, 3.2, 1.6, a, 0, Math.PI * 2);
    }
    ctx.fill();
  } else if (id === 'labu') {
    ctx.fillStyle = '#e8873c';
    ctx.beginPath(); ctx.ellipse(0, 2, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,84,32,0.6)'; ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(i * 3.4, 2, 2, 7.4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#6d8a48';
    ctx.fillRect(-1, -8, 2, 4);
  } else {
    ctx.fillStyle = '#e9e6c2';
    ctx.beginPath(); ctx.ellipse(0, 1, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,150,100,0.6)'; ctx.lineWidth = 1.2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.arc(i * 4, 1, 8, -1.1, 1.1); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawHotbar(ctx, world, ui, t) {
  const total = 5;
  const slot = 74, gap = 10;
  const w = total * slot + (total - 1) * gap;
  const x = (VIEW.w - w) / 2, y = 706;
  panel(ctx, x - 14, y - 14, w + 28, 78, 0.84);

  CROP_LIST.forEach((id, i) => {
    const sx = x + i * (slot + gap);
    const selected = ui.seed === id;
    rr(ctx, sx, y, slot, 50, 10);
    ctx.fillStyle = selected ? 'rgba(242,182,76,0.26)' : 'rgba(247,234,210,0.06)';
    ctx.fill();
    ctx.strokeStyle = selected ? P.gold : 'rgba(247,234,210,0.18)';
    ctx.lineWidth = selected ? 2 : 1;
    rr(ctx, sx, y, slot, 50, 10); ctx.stroke();
    drawSeedIcon(ctx, sx + 22, y + 25, id, 0.9);
    ctx.font = `700 11px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = selected ? P.cream : 'rgba(247,234,210,0.7)';
    ctx.fillText(CROPS[id].name.split(' ')[0], sx + 38, y + 22);
    ctx.font = `600 10px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.45)';
    ctx.fillText('×' + world.seeds[id], sx + 38, y + 37);
    ctx.font = `600 9px ${FONT}`;
    ctx.fillStyle = selected ? P.gold : 'rgba(247,234,210,0.35)';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), sx + 6, y + 12);
  });

  const cx = x + 4 * (slot + gap);
  const canSel = ui.tool === 'can';
  rr(ctx, cx, y, slot, 50, 10);
  ctx.fillStyle = canSel ? 'rgba(127,198,214,0.26)' : 'rgba(247,234,210,0.06)';
  ctx.fill();
  ctx.strokeStyle = canSel ? '#7fc6d6' : 'rgba(247,234,210,0.18)';
  ctx.lineWidth = canSel ? 2 : 1;
  rr(ctx, cx, y, slot, 50, 10); ctx.stroke();
  ctx.save();
  ctx.translate(cx + 19, y + 27);
  ctx.scale(0.78, 0.78);
  drawCan(ctx, 0, 0, ui.watering ? 1 : 0, t);
  ctx.restore();
  ctx.font = `700 10.5px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = canSel ? P.cream : 'rgba(247,234,210,0.75)';
  ctx.fillText('Water', cx + 35, y + 22);
  ctx.font = `600 9px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.45)';
  ctx.fillText('Q / klik', cx + 35, y + 36);
  ctx.font = `600 9px ${FONT}`;
  ctx.fillStyle = canSel ? '#7fc6d6' : 'rgba(247,234,210,0.35)';
  ctx.fillText('Q', cx + 6, y + 12);
}

function drawEventToast(ctx, world, t) {
  if (!world.lastEvent || !world.eventTime) return;
  const age = t - world.eventTime;
  if (age > 2.6) return;
  const a = age < 0.2 ? age / 0.2 : age > 2.1 ? 1 - (age - 2.1) / 0.5 : 1;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, a));
  ctx.font = `600 13px ${FONT}`;
  const tw = ctx.measureText(world.lastEvent).width;
  const x = (VIEW.w - tw - 36) / 2, y = 636;
  rr(ctx, x, y, tw + 36, 30, 15);
  ctx.fillStyle = 'rgba(30,20,30,0.82)'; ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.4)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = P.cream;
  ctx.textAlign = 'left';
  ctx.fillText(world.lastEvent, x + 18, y + 20);
  ctx.restore();
}

function drawLanternBadge(ctx, world) {
  const x = 1056, y = 470, w = 200, h = 34;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = 'rgba(242,182,76,0.12)'; ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.34)'; ctx.lineWidth = 1; ctx.stroke();
  drawLantern(ctx, x + 22, y + 19, 0, false);
  ctx.font = `600 10px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(247,234,210,0.8)';
  ctx.fillText('Lantern lit', x + 42, y + 15);
  ctx.fillStyle = 'rgba(247,234,210,0.45)';
  ctx.fillText('snails stay away', x + 42, y + 27);
}

// ---------------------------------------------------------------- night overlay

export function drawNightOverlay(ctx, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, 'rgba(18,14,40,0.30)');
  g.addColorStop(0.6, 'rgba(18,14,40,0.18)');
  g.addColorStop(1, 'rgba(18,14,40,0.34)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  if (world.lantern) {
    drawLantern(ctx, 640, 300, t, true);
    for (const bed of world.beds) drawLantern(ctx, bed.x + bed.w - 18, bed.y + 4, t + bed.i, false);
  }
  for (const snail of world.snails || []) drawSnail(ctx, snail, t);

  // moonlit rim
  ctx.strokeStyle = 'rgba(210,220,255,0.10)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, VIEW.w - 2, VIEW.h - 2);
}

// ---------------------------------------------------------------- title & end

export function drawTitle(ctx, world, t) {
  ctx.fillStyle = 'rgba(24,14,26,0.34)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const vg = ctx.createRadialGradient(640, 400, 220, 640, 420, 760);
  vg.addColorStop(0, 'rgba(24,14,26,0)');
  vg.addColorStop(1, 'rgba(24,14,26,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  const cx = 640;
  ctx.save();
  ctx.textAlign = 'center';
  // ribbon
  rr(ctx, cx - 300, 128, 600, 208, 26);
  ctx.fillStyle = 'rgba(38,24,38,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = `600 14px ${FONT}`;
  ctx.fillStyle = 'rgba(242,182,76,0.9)';
  ctx.fillText('A  G A R D E N  O N  T H E  H I L L S I D E', cx, 168);

  const grad = ctx.createLinearGradient(cx - 240, 0, cx + 240, 0);
  grad.addColorStop(0, '#f6d9a4');
  grad.addColorStop(0.5, '#f2b64c');
  grad.addColorStop(1, '#e8894a');
  ctx.font = `700 78px ${SERIF}`;
  ctx.fillStyle = grad;
  ctx.fillText('KEBUN SENJA', cx, 246);
  ctx.font = `italic 500 22px ${SERIF}`;
  ctx.fillStyle = 'rgba(247,234,210,0.82)';
  ctx.fillText('Sunset Garden', cx, 282);
  ctx.font = `500 13.5px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.6)';
  ctx.fillText('One growing year. Fifteen days. Forty crops for the Harvest Festival.', cx, 310);

  // start prompt
  const pulse = 0.72 + 0.28 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  rr(ctx, cx - 132, 366, 264, 48, 24);
  ctx.fillStyle = 'rgba(242,182,76,0.92)';
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.font = `700 16px ${FONT}`;
  ctx.fillStyle = '#3a2438';
  ctx.fillText('SPACE  ·  START THE DAY', cx, 396);

  // controls card
  rr(ctx, cx - 300, 438, 600, 120, 18);
  ctx.fillStyle = 'rgba(30,20,30,0.55)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(247,234,210,0.16)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.font = `600 11px ${FONT}`;
  ctx.textAlign = 'left';
  const controls = [
    ['WASD / Arrows', 'walk Mira'],
    ['1 – 4', 'pick a seed'],
    ['Click bed', 'plant · water · harvest'],
    ['Q', 'water the bed in front'],
    ['Space', 'end the day'],
    ['M / P', 'mute · pause'],
  ];
  controls.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const lx = cx - 278 + col * 292, ly = 470 + row * 30;
    ctx.font = `700 11px ${FONT}`;
    ctx.fillStyle = P.gold;
    ctx.fillText(k, lx, ly);
    ctx.font = `500 11px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.7)';
    ctx.fillText(v, lx + 104, ly);
  });

  // season strip preview
  ctx.font = `500 10.5px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(247,234,210,0.45)';
  ctx.fillText('SPRING  ·  SUMMER  ·  AUTUMN   —   5 days each, one Harvest Festival', cx, 596);
  ctx.restore();
}

export function drawEnd(ctx, world, stats, t) {
  ctx.fillStyle = 'rgba(20,12,24,0.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const glow = ctx.createRadialGradient(640, 300, 60, 640, 360, 620);
  glow.addColorStop(0, stats.win ? 'rgba(242,182,76,0.22)' : 'rgba(140,150,190,0.14)');
  glow.addColorStop(1, 'rgba(20,12,24,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // festival bunting
  for (let i = 0; i < 15; i++) {
    const x = 150 + i * 70;
    const y = 128 + Math.sin(i * 0.9) * 10;
    ctx.fillStyle = ['#f2b64c', '#c96f7a', '#7d9a63', '#e8894a'][i % 4];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 22, y);
    ctx.lineTo(x + 11, y + 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(247,234,210,0.4)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 15; i++) {
    const x = 150 + i * 70, y = 128 + Math.sin(i * 0.9) * 10;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  const cx = 640;
  ctx.save();
  ctx.textAlign = 'center';
  rr(ctx, cx - 330, 176, 660, 470, 28);
  ctx.fillStyle = 'rgba(38,24,38,0.86)';
  ctx.fill();
  ctx.strokeStyle = stats.win ? 'rgba(242,182,76,0.6)' : 'rgba(200,190,210,0.35)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.font = `600 13px ${FONT}`;
  ctx.fillStyle = 'rgba(242,182,76,0.9)';
  ctx.fillText('END OF AUTUMN  ·  HARVEST FESTIVAL', cx, 214);

  ctx.font = `700 52px ${SERIF}`;
  ctx.fillStyle = stats.win ? '#f6d9a4' : '#d9cfe0';
  ctx.fillText(stats.win ? 'The Festival Feasts' : 'The Garden Sleeps', cx, 268);
  ctx.font = `italic 500 16px ${SERIF}`;
  ctx.fillStyle = 'rgba(247,234,210,0.72)';
  ctx.fillText(stats.win
    ? 'Mira sets the last basket on the long table. Lanterns answer the dusk.'
    : 'Frost gathers on the empty beds. There is always another spring.', cx, 296);

  // big stat: harvest vs goal
  ctx.font = `700 74px ${SERIF}`;
  ctx.fillStyle = stats.win ? P.gold : '#c9b8d8';
  ctx.fillText(stats.harvested + '', cx - 60, 392);
  ctx.font = `600 18px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.55)';
  ctx.textAlign = 'left';
  ctx.fillText('/ ' + stats.goal + ' crops', cx - 10, 392);
  ctx.textAlign = 'center';
  ctx.font = `500 11px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.45)';
  ctx.fillText('HARVESTED', cx - 60, 414);

  const rows = [
    ['Coins earned', stats.coins + 'c'],
    ['Crop variety', stats.variety + ' / 4'],
    ['Nights kept', stats.nights],
    ['Snails repelled', stats.snails],
    ['Weeds cleared', stats.weeds],
  ];
  rows.forEach(([k, v], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const bx = cx - 260 + col * 280, by = 456 + row * 30;
    ctx.textAlign = 'left';
    ctx.font = `500 12px ${FONT}`;
    ctx.fillStyle = 'rgba(247,234,210,0.55)';
    ctx.fillText(k, bx, by);
    ctx.textAlign = 'right';
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = P.cream;
    ctx.fillText(String(v), bx + 230, by);
  });

  if (stats.varietyBonus) {
    ctx.textAlign = 'center';
    ctx.font = `600 12px ${FONT}`;
    ctx.fillStyle = P.gold;
    ctx.fillText('Variety bonus · all four crops reached the table', cx, 552);
  }

  const pulse = 0.7 + 0.3 * Math.sin(t * 3);
  ctx.globalAlpha = pulse;
  rr(ctx, cx - 120, 578, 240, 42, 21);
  ctx.fillStyle = 'rgba(242,182,76,0.9)';
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#3a2438';
  ctx.fillText('SPACE  ·  PLANT AGAIN', cx, 604);
  ctx.restore();
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,12,24,0.5)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = 'center';
  ctx.font = `700 42px ${SERIF}`;
  ctx.fillStyle = P.cream;
  ctx.fillText('Paused', VIEW.w / 2, VIEW.h / 2 - 8);
  ctx.font = `500 14px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.65)';
  ctx.fillText('Press P to return to the garden', VIEW.w / 2, VIEW.h / 2 + 26);
}

export function drawDawnSummary(ctx, summary, alpha) {
  if (!summary) return;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const w = 420, h = 132, x = (VIEW.w - w) / 2, y = 500;
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(30,20,30,0.88)'; ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.4)'; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = P.gold;
  ctx.fillText('DAY ' + summary.day + '  ·  ' + summary.season.toUpperCase(), x + 22, y + 30);
  const bits = [
    summary.rain ? 'Rain watered every bed' : 'Sun dried the soil',
    summary.grown + ' crops grew',
    summary.bitten > 0 ? summary.bitten + ' bitten by snails' : 'No snail damage',
    summary.weeds > 0 ? summary.weeds + ' new weeds' : 'No new weeds',
  ];
  ctx.font = `500 12px ${FONT}`;
  bits.forEach((b, i) => {
    ctx.fillStyle = 'rgba(247,234,210,0.72)';
    ctx.fillText('· ' + b, x + 22, y + 58 + i * 19);
  });
  ctx.restore();
}

export function drawVignette(ctx) {
  const vg = ctx.createRadialGradient(640, 400, 380, 640, 420, 820);
  vg.addColorStop(0, 'rgba(20,10,24,0)');
  vg.addColorStop(1, 'rgba(20,10,24,0.32)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

export function drawHoverHint(ctx, bed, ui) {
  if (!bed) return;
  let text = '';
  if (bed.weed) text = 'Click · clear weeds';
  else if (bed.crop && bed.crop.stage >= MAX_STAGE) text = 'Click · harvest ' + CROPS[bed.crop.type].name;
  else if (bed.crop) text = CROPS[bed.crop.type].name + ' · ' + STAGE_NAMES[stageOf(bed.crop)];
  else if (ui.tool === 'can') text = 'Click · water this bed';
  else text = 'Click · plant ' + CROPS[ui.seed].name;
  ctx.font = `600 11px ${FONT}`;
  const tw = ctx.measureText(text).width;
  const x = Math.min(VIEW.w - tw - 26, Math.max(10, bed.x + bed.w / 2 - tw / 2 - 13));
  const y = bed.y - 26;
  rr(ctx, x, y, tw + 26, 22, 11);
  ctx.fillStyle = 'rgba(30,20,30,0.85)'; ctx.fill();
  ctx.strokeStyle = 'rgba(242,182,76,0.45)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = P.cream;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 13, y + 15);
}

export function drawBedStageLabels(ctx, world) {
  // A small legend of the five growth stages, tucked under the beds.
  const x = 250, y = 590;
  ctx.font = `600 9px ${FONT}`;
  ctx.fillStyle = 'rgba(247,234,210,0.34)';
  ctx.textAlign = 'left';
  ctx.fillText('GROWTH', x, y + 10);
  STAGE_NAMES.forEach((s, i) => {
    ctx.fillStyle = 'rgba(247,234,210,0.30)';
    ctx.fillText((i + 1) + ' ' + s, x + 56 + i * 62, y + 10);
  });
}
