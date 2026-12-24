// World state and generation: lake, rivers, bridges, extruded buildings,
// trees, market stalls and props for the four-season valley.
import { WORLD, DISTRICTS, SEASONS, seasonAt } from './data.js';
import { Lantern } from './seasons.js';

export function mulberry32(seed) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export const LAKE = { x: WORLD.cx, y: WORLD.cy, rx: 340, ry: 215 };
export const BRIDGES = [
  { x: WORLD.cx - 34, y: WORLD.cy + 120, w: 68, h: 230, name: 'South Bridge' },
  { x: WORLD.cx - 34, y: WORLD.cy - 350, w: 68, h: 230, name: 'North Bridge' },
  { x: WORLD.cx - 470, y: WORLD.cy - 30, w: 240, h: 60, name: 'West Bridge' },
  { x: WORLD.cx + 230, y: WORLD.cy - 30, w: 240, h: 60, name: 'East Bridge' },
  { x: 820, y: WORLD.cy - 28, w: 150, h: 56, name: 'Petal Crossing' },
  { x: 1630, y: WORLD.cy - 28, w: 150, h: 56, name: 'Frost Crossing' },
];

export const W = {
  player: { x: WORLD.cx, y: WORLD.cy + 300, vx: 0, vy: 0, face: 1, walkPhase: 0, moving: false },
  camera: { x: WORLD.cx, y: WORLD.cy, zoom: 0.82 },
  gold: 40, day: 1, timeOfDay: 0.38, paused: false, help: false, mapOpen: false,
  activeQuest: null, offeredQuest: 0, doneQuests: new Set(), openedPuzzles: 0,
  mount: null, toast: '', toastUntil: 0, dialog: null, startedAt: Date.now(),
};

export function toast(msg) { W.toast = msg; W.toastUntil = performance.now() + 4200; }

// --- generated scenery (seeded, same valley every visit) ---
const rng = mulberry32(20261224);
export const BUILDINGS = [], TREES = [], STALLS = [], PROPS = [], FLOWERS = [];
const WALLS = ['#fff3e0', '#ffe0ec', '#e3f2fd', '#fff8e1', '#f3e5f5', '#e8f5e9', '#fbe9e7'];
for (const d of DISTRICTS) {
  const n = d.name === 'Sunmarket' ? 12 : 9;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + rng() * 0.4, rad = 95 + rng() * 130;
    BUILDINGS.push({ x: d.x + Math.cos(ang) * rad, y: d.y + Math.sin(ang) * rad * 0.8,
      w: 56 + rng() * 44, h: 44 + rng() * 30, tall: 34 + rng() * 46,
      wall: WALLS[Math.floor(rng() * WALLS.length)], roof: SEASONS[d.season].roof,
      season: d.season, tower: i === 0 });
  }
  if (d.name === 'Sunmarket' || d.name === 'Crystal Market' || d.season === 'summer')
    for (let i = 0; i < 14; i++)
      STALLS.push({ x: d.x + (rng() - 0.5) * 340, y: d.y + (rng() - 0.5) * 260,
        hue: Math.floor(rng() * 360), season: d.season });
}
for (let i = 0; i < 340; i++) {
  const x = 60 + rng() * (WORLD.w - 120), y = 60 + rng() * (WORLD.h - 120);
  if (inLake(x, y, 30) || Math.abs(x - WORLD.cx) < 60 || Math.abs(y - WORLD.cy) < 55) continue;
  if (DISTRICTS.some(d => Math.hypot(d.x - x, d.y - y) < 105)) continue;
  TREES.push({ x, y, r: 20 + rng() * 18, season: seasonAt(x, y), lean: rng() * 6.28 });
}
for (let i = 0; i < 900; i++) {
  const x = rng() * WORLD.w, y = rng() * WORLD.h;
  if (!inLake(x, y, 0)) FLOWERS.push({ x, y, season: seasonAt(x, y), s: 2 + rng() * 3 });
}
for (const d of DISTRICTS)
  for (let i = 0; i < 6; i++)
    PROPS.push({ x: d.x + (rng() - 0.5) * 380, y: d.y + (rng() - 0.5) * 300,
      kind: ['lamp', 'fence', 'barrel', 'sign'][i % 4], season: d.season });

export function inLake(x, y, pad) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}
export function onBridge(x, y) {
  return BRIDGES.some(b => x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 6 && y < b.y + b.h + 6);
}
export function inRiver(x, y) {
  return (Math.abs(x - WORLD.cx) < 42 && Math.abs(y - WORLD.cy) > 150) ||
         (Math.abs(y - WORLD.cy) < 38 && Math.abs(x - WORLD.cx) > 300);
}
// Water blocks you — unless your lantern carries winter and freezes it solid,
// or you ride a boat / balloon.
export function blockedAt(x, y) {
  if (x < 40 || y < 40 || x > WORLD.w - 40 || y > WORLD.h - 40) return true;
  const frozen = Lantern.carried === 'winter';
  const sails = W.mount && (W.mount.type === 'boat' || W.mount.type === 'balloon');
  if (!frozen && !sails && !onBridge(x, y) && (inLake(x, y, -6) || inRiver(x, y))) return true;
  for (const b of BUILDINGS)
    if (Math.abs(x - b.x) < b.w / 2 && y > b.y - 8 && y < b.y + b.h / 2) return true;
  return false;
}

export function saveGame() {
  try { localStorage.setItem('seasonfall-vale', JSON.stringify({
    gold: W.gold, day: W.day, carried: Lantern.carried,
    done: [...W.doneQuests], x: W.player.x, y: W.player.y })); } catch { /* private mode */ }
}
export function loadGame() {
  try {
    const s = JSON.parse(localStorage.getItem('seasonfall-vale') || 'null');
    if (!s) return;
    W.gold = s.gold ?? W.gold; W.day = s.day ?? 1;
    if (SEASONS[s.carried]) Lantern.carried = s.carried;
    W.doneQuests = new Set(s.done || []);
    if (s.x) { W.player.x = s.x; W.player.y = s.y; }
  } catch { /* fresh valley */ }
}
