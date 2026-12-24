// Rendering: pseudo-3D extruded buildings, layered trees, a big lantern
// hero, season particles, clean HUD, minimap and the full valley map.
import { WORLD, SEASONS, SEASON_ORDER, DISTRICTS, LANDMARKS, SHRINES, PUZZLES, MOUNTS, NPCS, seasonAt } from './data.js';
import { W, LAKE, BRIDGES, BUILDINGS, TREES, STALLS, PROPS, FLOWERS } from './world.js';
import { Lantern } from './seasons.js';
import { npcPosition } from './npc.js';
import { offeredQuest, questLedgerLines } from './quests.js';

const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
export const VIEW = { w: 1280, h: 720 };

function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function pill(x, y, text, font, fg = '#fff', bg = 'rgba(20,24,40,0.72)') {
  ctx.font = font; const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = bg; rr(x - w / 2, y - 16, w, 32, 16); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1); return w;
}
function shadow(x, y, rx, ry) {
  ctx.fillStyle = 'rgba(30,30,60,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill();
}

function drawGround(cam) {
  const quads = [
    ['spring', 0, 0], ['summer', WORLD.cx, 0], ['autumn', 0, WORLD.cy], ['winter', WORLD.cx, WORLD.cy]];
  for (const [season, qx, qy] of quads) {
    const S = SEASONS[season];
    ctx.fillStyle = S.ground; ctx.fillRect(qx, qy, WORLD.cx, WORLD.cy);
    ctx.fillStyle = S.ground2;
    const cell = 162;
    for (let x = qx; x < qx + WORLD.cx; x += cell)
      for (let y = qy; y < qy + WORLD.cy; y += cell)
        if (((x / cell) | 0) + ((y / cell) | 0) % 2 === 0 || (((x + y) / cell) | 0) % 2 === 0)
          if ((((x - qx) / cell) | 0) % 2 === (((y - qy) / cell) | 0) % 2)
            ctx.fillRect(x, y, cell, cell);
    // season field stripes
    ctx.save(); ctx.beginPath(); ctx.rect(qx, qy, WORLD.cx, WORLD.cy); ctx.clip();
    ctx.strokeStyle = S.deep + '33'; ctx.lineWidth = 10;
    for (let i = -8; i < 22; i++) {
      ctx.beginPath();
      ctx.moveTo(qx + i * 130, qy + WORLD.cy); ctx.lineTo(qx + i * 130 + 420, qy); ctx.stroke();
    }
    ctx.restore();
  }
  // paths from districts to the lake bridges
  ctx.strokeStyle = '#e8d5a8'; ctx.lineCap = 'round';
  for (const d of DISTRICTS) {
    ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(d.x, d.y);
    ctx.quadraticCurveTo((d.x + WORLD.cx) / 2, d.y, WORLD.cx + (d.x < WORLD.cx ? -330 : 330), WORLD.cy);
    ctx.stroke();
    ctx.fillStyle = '#efe0b8'; ctx.beginPath(); ctx.arc(d.x, d.y, 118, 0, 6.29); ctx.fill();
    ctx.strokeStyle = SEASONS[d.season].deep; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(d.x, d.y, 118, 0, 6.29); ctx.stroke();
    ctx.strokeStyle = '#e8d5a8';
  }
  for (const f of FLOWERS) {
    if (Math.abs(f.x - cam.x) > 900 || Math.abs(f.y - cam.y) > 640) continue;
    ctx.fillStyle = SEASONS[f.season].accent;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 6.29); ctx.fill();
  }
}

function drawWater(t) {
  const frozen = Lantern.carried === 'winter';
  ctx.fillStyle = frozen ? '#bfe0f7' : '#2e86d8';
  ctx.fillRect(WORLD.cx - 44, 0, 88, WORLD.h);
  ctx.fillRect(0, WORLD.cy - 40, WORLD.w, 80);
  const g = ctx.createRadialGradient(LAKE.x - 90, LAKE.y - 70, 60, LAKE.x, LAKE.y, LAKE.rx);
  g.addColorStop(0, frozen ? '#e6f4ff' : '#5db4f2'); g.addColorStop(1, frozen ? '#a8d4f5' : '#1d64b8');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = frozen ? '#ffffff' : '#bfe6ff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx - 8, LAKE.ry - 8, 0, 0, 6.29); ctx.stroke();
  ctx.strokeStyle = frozen ? 'rgba(90,150,210,0.6)' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 26; i++) {
    const x = LAKE.x + Math.sin(i * 2.7) * LAKE.rx * 0.78;
    const y = LAKE.y + Math.cos(i * 1.9) * LAKE.ry * 0.72 + Math.sin(t * 0.002 + i) * 4;
    ctx.beginPath(); ctx.arc(x, y, 16 + (i % 4) * 7, 0.2, 2.4); ctx.stroke();
  }
  // bridges
  for (const b of BRIDGES) {
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = '#a9713f';
    const horiz = b.w > b.h;
    for (let i = 0; i < (horiz ? b.w : b.h); i += 22)
      ctx.fillRect(horiz ? b.x + i : b.x + 4, horiz ? b.y + 4 : b.y + i, horiz ? 14 : b.w - 8, horiz ? b.h - 8 : 14);
    ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 5; ctx.strokeRect(b.x, b.y, b.w, b.h);
  }
}

function drawClockTower(t) {
  const x = LAKE.x, y = LAKE.y;
  shadow(x, y + 66, 92, 24);
  ctx.fillStyle = '#7ec850'; ctx.beginPath(); ctx.ellipse(x, y + 52, 104, 40, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#f5ead2'; ctx.fillRect(x - 34, y - 150, 68, 205);
  ctx.fillStyle = '#e2d2ae'; ctx.fillRect(x + 14, y - 150, 20, 205);
  ctx.fillStyle = '#5b4a8a';
  ctx.beginPath(); ctx.moveTo(x - 48, y - 148); ctx.lineTo(x, y - 232); ctx.lineTo(x + 48, y - 148); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - 238, 9, 0, 6.29); ctx.fill();
  // four-season clock face
  const cols = ['#57b24a', '#e3b83e', '#d97a2b', '#7fb2d9'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = cols[i]; ctx.beginPath();
    ctx.moveTo(x, y - 104); ctx.arc(x, y - 104, 30, i * 1.571 - 0.785, (i + 1) * 1.571 - 0.785); ctx.fill();
  }
  ctx.strokeStyle = '#3a2f5a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y - 104, 30, 0, 6.29); ctx.stroke();
  const a = t * 0.0004;
  ctx.beginPath(); ctx.moveTo(x, y - 104); ctx.lineTo(x + Math.cos(a) * 24, y - 104 + Math.sin(a) * 24); ctx.stroke();
  ctx.fillStyle = '#3a2f5a'; ctx.fillRect(x - 13, y + 6, 26, 48);
  pill(x, y + 96, 'SEASON CLOCK TOWER', 'bold 19px system-ui');
}

function drawBuilding(b) {
  shadow(b.x + 10, b.y + b.h / 2 + 8, b.w * 0.62, 14);
  const top = b.y - b.h / 2 - b.tall;
  ctx.fillStyle = b.wall; ctx.fillRect(b.x - b.w / 2, top + 22, b.w, b.h + b.tall - 22);
  ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(b.x + b.w / 6, top + 22, b.w / 3, b.h + b.tall - 22);
  // extruded roof
  ctx.fillStyle = b.roof;
  ctx.beginPath();
  ctx.moveTo(b.x - b.w / 2 - 9, top + 26); ctx.lineTo(b.x, top - 16);
  ctx.lineTo(b.x + b.w / 2 + 9, top + 26); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath(); ctx.moveTo(b.x - b.w / 2 - 9, top + 26); ctx.lineTo(b.x, top - 16);
  ctx.lineTo(b.x, top + 26); ctx.closePath(); ctx.fill();
  if (b.tower) {
    ctx.fillStyle = b.roof;
    ctx.beginPath(); ctx.moveTo(b.x - 13, top - 12); ctx.lineTo(b.x, top - 58);
    ctx.lineTo(b.x + 13, top - 12); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffdf7e';
  for (let i = -1; i <= 1; i++) ctx.fillRect(b.x + i * b.w / 3.4 - 6, top + 44, 12, 16);
  ctx.fillStyle = '#6b4423'; ctx.fillRect(b.x - 8, b.y + b.h / 2 - 30, 16, 30);
}

function drawTree(tr, t) {
  const S = SEASONS[tr.season];
  shadow(tr.x + 7, tr.y + 6, tr.r * 0.95, tr.r * 0.34);
  ctx.fillStyle = '#6b4423'; ctx.fillRect(tr.x - 4, tr.y - tr.r * 0.7, 8, tr.r * 0.85);
  const sway = Math.sin(t * 0.0012 + tr.lean) * 2.5;
  for (const [dx, dy, r, c] of [[-0.45, -0.85, 0.72, S.deep], [0.45, -0.85, 0.72, S.tree],
                                [0, -1.3, 0.88, S.tree], [0, -1.05, 0.62, S.blossom]]) {
    ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(tr.x + dx * tr.r + sway, tr.y + dy * tr.r, r * tr.r * 0.72, 0, 6.29); ctx.fill();
  }
  if (tr.season === 'winter') {
    ctx.fillStyle = '#ffffff'; ctx.beginPath();
    ctx.arc(tr.x + sway, tr.y - tr.r * 1.55, tr.r * 0.4, 0, 6.29); ctx.fill();
  }
}

function drawStall(s) {
  shadow(s.x, s.y + 20, 34, 9);
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(s.x - 28, s.y - 6, 56, 26);
  ctx.fillStyle = `hsl(${s.hue} 80% 55%)`;
  ctx.beginPath(); ctx.moveTo(s.x - 36, s.y - 8); ctx.lineTo(s.x, s.y - 42);
  ctx.lineTo(s.x + 36, s.y - 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = -2; i <= 2; i++) ctx.fillRect(s.x + i * 13 - 3, s.y - 30 + Math.abs(i) * 6, 6, 20);
  const goods = ['#ff5a5a', '#ffb02e', '#7ec850', '#b678e8'];
  goods.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath();
    ctx.arc(s.x - 18 + i * 12, s.y + 6, 6, 0, 6.29); ctx.fill(); });
}

function drawShrine(s, t) {
  const S = SEASONS[s.season];
  shadow(s.x, s.y + 16, 44, 13);
  ctx.strokeStyle = '#8d99ae'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(s.x, s.y + 8, 42, 18, 0, 0, 6.29); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.29;
    ctx.fillStyle = '#aebacd';
    ctx.fillRect(s.x + Math.cos(a) * 40 - 6, s.y + Math.sin(a) * 17 - 26, 12, 30);
  }
  const bob = Math.sin(t * 0.003 + s.x) * 5;
  const g = ctx.createRadialGradient(s.x, s.y - 46 + bob, 2, s.x, s.y - 46 + bob, 52);
  g.addColorStop(0, S.glow + '0.95)'); g.addColorStop(1, S.glow + '0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y - 46 + bob, 52, 0, 6.29); ctx.fill();
  ctx.fillStyle = S.accent; ctx.beginPath(); ctx.arc(s.x, s.y - 46 + bob, 17, 0, 6.29); ctx.fill();
  ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(S.icon, s.x, s.y - 45 + bob);
}

function drawPuzzle(p, t) {
  const S = SEASONS[p.need];
  shadow(p.x, p.y + 30, 62, 15);
  ctx.fillStyle = '#7d8aa0';
  ctx.fillRect(p.x - 58, p.y - 74, 20, 104); ctx.fillRect(p.x + 38, p.y - 74, 20, 104);
  ctx.fillStyle = S.deep; ctx.fillRect(p.x - 66, p.y - 92, 132, 22);
  if (!p.open) {
    const icy = p.need === 'spring';
    ctx.fillStyle = icy ? 'rgba(170,220,255,0.92)' : S.accent;
    ctx.fillRect(p.x - 38, p.y - 70, 76, 100);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 4; i++) ctx.fillRect(p.x - 34 + i * 19, p.y - 66, 7, 92);
    ctx.font = '34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(S.icon, p.x, p.y - 16);
  } else {
    ctx.fillStyle = 'rgba(90,200,110,0.85)';
    ctx.beginPath(); ctx.arc(p.x, p.y - 20, 22, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✓', p.x, p.y - 19);
  }
}

function drawMountFigure(m, x, y, face, t) {
  const S = SEASONS[m.season];
  shadow(x, y + 16, 46, 12);
  if (m.type === 'balloon') {
    ctx.fillStyle = S.accent; ctx.beginPath(); ctx.ellipse(x, y - 108, 42, 50, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(x, y - 108, 15, 50, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 24, y - 70); ctx.lineTo(x - 15, y - 26);
    ctx.moveTo(x + 24, y - 70); ctx.lineTo(x + 15, y - 26); ctx.stroke();
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(x - 19, y - 28, 38, 26);
    return;
  }
  if (m.type === 'boat') {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath(); ctx.moveTo(x - 52, y); ctx.lineTo(x + 52, y);
    ctx.lineTo(x + 34, y + 24); ctx.lineTo(x - 34, y + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(x, y - 78); ctx.lineTo(x, y - 4); ctx.lineTo(x + 38 * face, y - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = S.accent; ctx.fillRect(x - 3, y - 82, 6, 80);
    return;
  }
  // horse / sled / cart share a body
  const bob = Math.sin(t * 0.01) * 2;
  ctx.fillStyle = m.type === 'sled' ? '#b03a3a' : '#9a6636';
  ctx.beginPath(); ctx.ellipse(x, y - 22 + bob, 44, 21, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#7c4f27';
  ctx.beginPath(); ctx.ellipse(x + 44 * face, y - 44 + bob, 17, 12, face * 0.6, 0, 6.29); ctx.fill();
  ctx.fillStyle = S.accent; ctx.fillRect(x - 16, y - 48 + bob, 32, 15);
  ctx.strokeStyle = '#5d3a1e'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  if (m.type === 'sled') {
    ctx.beginPath(); ctx.moveTo(x - 52, y + 12); ctx.lineTo(x + 58, y + 12); ctx.stroke();
  } else if (m.type === 'cart') {
    ctx.fillStyle = '#5d3a1e';
    for (const dx of [-30, 30]) { ctx.beginPath(); ctx.arc(x + dx, y + 10, 13, 0, 6.29); ctx.fill(); }
  } else {
    for (const dx of [-30, -14, 18, 34]) {
      ctx.beginPath(); ctx.moveTo(x + dx, y - 8);
      ctx.lineTo(x + dx + Math.sin(t * 0.012 + dx) * 7, y + 16); ctx.stroke();
    }
  }
}

function drawPerson(x, y, scale, cloak, skin, face, phase, lanternSeason) {
  shadow(x, y + 4, 22 * scale, 7 * scale);
  const step = Math.sin(phase) * 6 * scale;
  ctx.strokeStyle = '#3a3350'; ctx.lineWidth = 7 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y - 26 * scale); ctx.lineTo(x - 9 * scale + step, y);
  ctx.moveTo(x, y - 26 * scale); ctx.lineTo(x + 9 * scale - step, y); ctx.stroke();
  // cloak
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x, y - 72 * scale);
  ctx.quadraticCurveTo(x + 24 * scale, y - 40 * scale, x + 19 * scale, y - 14 * scale);
  ctx.lineTo(x - 19 * scale, y - 14 * scale);
  ctx.quadraticCurveTo(x - 24 * scale, y - 40 * scale, x, y - 72 * scale);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath(); ctx.moveTo(x, y - 72 * scale);
  ctx.quadraticCurveTo(x + 12 * scale, y - 42 * scale, x + 8 * scale, y - 14 * scale);
  ctx.lineTo(x - 2 * scale, y - 14 * scale); ctx.closePath(); ctx.fill();
  // head + hood
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - 78 * scale, 13 * scale, 0, 6.29); ctx.fill();
  ctx.fillStyle = cloak; ctx.beginPath();
  ctx.arc(x, y - 82 * scale, 15 * scale, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#2b2440';
  ctx.beginPath(); ctx.arc(x + 5 * face * scale, y - 78 * scale, 2.2 * scale, 0, 6.29); ctx.fill();
  if (lanternSeason) {
    const S = SEASONS[lanternSeason];
    const lx = x + 30 * face * scale, ly = y - 44 * scale + Math.sin(phase * 0.7) * 3;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66 * scale);
    g.addColorStop(0, S.glow + '0.95)'); g.addColorStop(0.35, S.glow + '0.45)'); g.addColorStop(1, S.glow + '0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(lx, ly, 66 * scale, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#3a3350'; ctx.lineWidth = 5 * scale;
    ctx.beginPath(); ctx.moveTo(x + 12 * face * scale, y - 56 * scale); ctx.lineTo(lx, ly - 12 * scale); ctx.stroke();
    ctx.fillStyle = '#3a3350'; rr(lx - 10 * scale, ly - 14 * scale, 20 * scale, 27 * scale, 5 * scale); ctx.fill();
    ctx.fillStyle = S.accent; rr(lx - 6 * scale, ly - 9 * scale, 12 * scale, 17 * scale, 3 * scale); ctx.fill();
    ctx.font = `${15 * scale}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(S.icon, lx, ly);
  }
}

function drawAura(t) {
  const p = W.player, S = SEASONS[Lantern.carried];
  const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, Lantern.auraRadius);
  g.addColorStop(0, S.glow + '0.42)'); g.addColorStop(0.75, S.glow + '0.22)'); g.addColorStop(1, S.glow + '0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, Lantern.auraRadius, 0, 6.29); ctx.fill();
  ctx.strokeStyle = S.glow + '0.75)'; ctx.lineWidth = 3; ctx.setLineDash([12, 10]);
  ctx.beginPath(); ctx.arc(p.x, p.y, Lantern.auraRadius - 6, t * 0.0004, t * 0.0004 + 6.29); ctx.stroke();
  ctx.setLineDash([]);
  // transformed ground: carried-season flora inside the aura
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399 + t * 0.00025, r = 34 + (i * 37) % 105;
    const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r * 0.8;
    ctx.fillStyle = i % 3 ? S.accent : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.29); ctx.fill();
  }
}

function drawParticles(cam, t) {
  for (let i = 0; i < 150; i++) {
    const seed = i * 137.5;
    const x = cam.x + ((seed * 7 + t * 0.018 * (1 + i % 3)) % 1500) - 750;
    const y = cam.y + ((seed * 11 + t * 0.03 * (1 + i % 4)) % 950) - 475;
    const season = seasonAt(x, y), S = SEASONS[season];
    ctx.fillStyle = season === 'winter' ? 'rgba(255,255,255,0.95)' : S.accent;
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.arc(x, y, season === 'winter' ? 3 : 3.6, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawLabels(cam) {
  if (Lantern.carried === 'winter' && Math.abs(cam.x - LAKE.x) < 900)
    pill(LAKE.x - 320, LAKE.y + LAKE.ry - 30, '❄ FROZEN LAKE — WALK ACROSS',
      'bold 21px system-ui', '#0d3a66', 'rgba(230,246,255,0.94)');
  for (const d of DISTRICTS) {
    if (Math.abs(d.x - cam.x) > 1050 || Math.abs(d.y - cam.y) > 700) continue;
    pill(d.x, d.y - 205, `${SEASONS[d.season].icon} ${d.name.toUpperCase()}`, 'bold 27px system-ui',
      '#fff', SEASONS[d.season].deep + 'dd');
  }
  const p = W.player;
  for (const lm of LANDMARKS) {
    if (Math.hypot(lm.x - p.x, lm.y - p.y) > 390) continue;
    ctx.fillStyle = SEASONS[lm.season].accent;
    ctx.beginPath(); ctx.moveTo(lm.x, lm.y - 34); ctx.lineTo(lm.x + 11, lm.y - 12);
    ctx.lineTo(lm.x - 11, lm.y - 12); ctx.closePath(); ctx.fill();
    pill(lm.x, lm.y - 52, lm.name, 'bold 18px system-ui');
  }
  for (const s of SHRINES)
    if (Math.hypot(s.x - p.x, s.y - p.y) < 330)
      pill(s.x, s.y - 96, `${s.name} · F`, 'bold 18px system-ui', '#fff', SEASONS[s.season].deep + 'dd');
  for (const pz of PUZZLES)
    if (Math.hypot(pz.x - p.x, pz.y - p.y) < 310)
      pill(pz.x, pz.y - 122, pz.open ? `${pz.name} ✓` : `${pz.name} — needs ${SEASONS[pz.need].name}`,
        'bold 18px system-ui', '#fff', pz.open ? 'rgba(40,130,60,0.85)' : 'rgba(20,24,40,0.78)');
  for (const m of MOUNTS)
    if (W.mount !== m && Math.hypot(m.x - p.x, m.y - p.y) < 230)
      pill(m.x, m.y - 92, `${m.name} · E`, 'bold 17px system-ui');
}

export function drawWorld(t) {
  const cam = W.camera;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#8fd0f5'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.translate(VIEW.w / 2, VIEW.h / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawGround(cam);
  drawWater(t);
  drawAura(t);
  for (const st of STALLS) drawStall(st);
  for (const pr of PROPS) {
    if (pr.kind === 'lamp') {
      ctx.fillStyle = '#3a3350'; ctx.fillRect(pr.x - 2, pr.y - 44, 5, 46);
      ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(pr.x, pr.y - 50, 8, 0, 6.29); ctx.fill();
    } else if (pr.kind === 'barrel') {
      ctx.fillStyle = '#9a6636'; ctx.beginPath(); ctx.ellipse(pr.x, pr.y, 13, 16, 0, 0, 6.29); ctx.fill();
    } else if (pr.kind === 'sign') {
      ctx.fillStyle = '#6b4423'; ctx.fillRect(pr.x - 3, pr.y - 34, 6, 36);
      ctx.fillStyle = SEASONS[pr.season].accent; ctx.fillRect(pr.x - 20, pr.y - 52, 40, 20);
    }
  }
  // depth-sorted actors and scenery
  const items = [];
  for (const s of SHRINES) items.push({ y: s.y + 14, draw: () => drawShrine(s, t) });
  for (const pz of PUZZLES) items.push({ y: pz.y + 28, draw: () => drawPuzzle(pz, t) });
  for (const b of BUILDINGS) items.push({ y: b.y + b.h / 2, draw: () => drawBuilding(b) });
  for (const tr of TREES) if (Math.abs(tr.x - cam.x) < 980 && Math.abs(tr.y - cam.y) < 700)
    items.push({ y: tr.y, draw: () => drawTree(tr, t) });
  for (const npc of NPCS) {
    const pos = npcPosition(npc, t);
    if (Math.abs(pos.x - cam.x) > 980 || Math.abs(pos.y - cam.y) > 700) continue;
    items.push({ y: pos.y, draw: () => drawPerson(pos.x, pos.y, 0.52,
      `hsl(${npc.hue} 65% 48%)`, '#f2c79b', Math.cos(npc.phase + t * 0.00016) > 0 ? 1 : -1,
      t * 0.008 + npc.phase, null) });
  }
  for (const m of MOUNTS) if (W.mount !== m)
    items.push({ y: m.y, draw: () => drawMountFigure(m, m.x, m.y, 1, t) });
  items.push({ y: LAKE.y + 60, draw: () => drawClockTower(t) });
  const p = W.player;
  items.push({ y: p.y + 2, draw: () => {
    if (W.mount) drawMountFigure(W.mount, p.x, p.y + 6, p.face, t);
    drawPerson(p.x, p.y - (W.mount ? 34 : 0), 1.14, '#5b3a9e', '#f7cf9f', p.face,
      p.moving ? p.walkPhase : 0.6, Lantern.carried);
  } });
  items.sort((a, b) => a.y - b.y).forEach(i => i.draw());
  drawParticles(cam, t);
  drawLabels(cam);
  // quest route arrow at screen edge of world
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // day tint + vignette
  const night = Math.max(0, Math.sin((W.timeOfDay - 0.72) * Math.PI * 2)) * 0.34;
  if (night > 0.01) { ctx.fillStyle = `rgba(16,20,60,${night})`; ctx.fillRect(0, 0, VIEW.w, VIEW.h); }
  const vg = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,16,50,0.28)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}

function panel(x, y, w, h) {
  ctx.fillStyle = 'rgba(18,22,42,0.82)'; rr(x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; rr(x, y, w, h, 16); ctx.stroke();
}
function text(str, x, y, font, color = '#fff', align = 'left') {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

export function drawMinimap(x, y, w, h, big = false) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const quads = [['spring', 0, 0], ['summer', WORLD.cx, 0], ['autumn', 0, WORLD.cy], ['winter', WORLD.cx, WORLD.cy]];
  for (const [season, qx, qy] of quads) {
    ctx.fillStyle = SEASONS[season].ground;
    ctx.fillRect(x + qx * sx, y + qy * sy, WORLD.cx * sx, WORLD.cy * sy);
  }
  ctx.fillStyle = '#2e86d8';
  ctx.beginPath(); ctx.ellipse(x + LAKE.x * sx, y + LAKE.y * sy, LAKE.rx * sx, LAKE.ry * sy, 0, 0, 6.29); ctx.fill();
  ctx.fillRect(x + (WORLD.cx - 44) * sx, y, 88 * sx, h);
  ctx.fillRect(x, y + (WORLD.cy - 40) * sy, w, 80 * sy);
  for (const d of DISTRICTS) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + d.x * sx, y + d.y * sy, big ? 6 : 3.5, 0, 6.29); ctx.fill();
    if (big) text(d.name, x + d.x * sx, y + d.y * sy - 12, 'bold 17px system-ui', '#14203c', 'center');
  }
  for (const s of SHRINES) {
    ctx.fillStyle = SEASONS[s.season].accent;
    ctx.beginPath(); ctx.arc(x + s.x * sx, y + s.y * sy, big ? 5 : 3, 0, 6.29); ctx.fill();
  }
  if (big) for (const [season, qx, qy] of quads)
    text(`${SEASONS[season].icon} ${SEASONS[season].name}`, x + (qx + 130) * sx, y + (qy + 64) * sy,
      '900 26px system-ui', SEASONS[season].deep, 'left');
  if (big) for (const lm of LANDMARKS) {
    ctx.fillStyle = 'rgba(20,32,60,0.8)';
    ctx.beginPath(); ctx.arc(x + lm.x * sx, y + lm.y * sy, 3, 0, 6.29); ctx.fill();
  }
  const target = W.activeQuest || offeredQuest();
  ctx.strokeStyle = '#3a1d7a'; ctx.lineWidth = big ? 7 : 5; ctx.setLineDash([8, 7]);
  ctx.beginPath(); ctx.moveTo(x + W.player.x * sx, y + W.player.y * sy);
  ctx.lineTo(x + target.x * sx, y + target.y * sy); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = big ? 4 : 3;
  ctx.beginPath(); ctx.moveTo(x + W.player.x * sx, y + W.player.y * sy);
  ctx.lineTo(x + target.x * sx, y + target.y * sy); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = '#ff3860'; ctx.beginPath();
  ctx.arc(x + target.x * sx, y + target.y * sy, big ? 8 : 5.5, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#5b3a9e'; ctx.beginPath();
  ctx.arc(x + W.player.x * sx, y + W.player.y * sy, big ? 9 : 6, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}

export function drawHud(t) {
  // title + hook
  panel(16, 14, 372, 76);
  text('SEASONFALL VALE', 34, 50, '900 30px system-ui');
  text('one valley · four seasons at once', 34, 76, '600 16px system-ui', '#ffd94d');
  // lantern meter
  panel(452, 14, 376, 76);
  text('SEASON LANTERN — you carry', 640, 40, '700 14px system-ui', '#cdd8ff', 'center');
  SEASON_ORDER.forEach((season, i) => {
    const S = SEASONS[season], x = 478 + i * 92, active = Lantern.carried === season;
    ctx.fillStyle = active ? S.accent : 'rgba(255,255,255,0.14)';
    rr(x, 48, 82, 32, 16); ctx.fill();
    text(`${S.icon} ${S.name}`, x + 41, 70, `800 ${active ? 15 : 13}px system-ui`,
      active ? '#14203c' : '#aebadd', 'center');
  });
  // minimap
  panel(1018, 14, 246, 196);
  drawMinimap(1030, 26, 222, 162);
  text('M — full map & ledger', 1141, 204, '600 13px system-ui', '#cdd8ff', 'center');
  // quest card
  const q = W.activeQuest || offeredQuest();
  panel(16, 548, 448, 156);
  text(W.activeQuest ? '★ ACTIVE QUEST' : '☆ QUEST OFFERED — press Q', 36, 580, '800 15px system-ui', '#ffd94d');
  wrapText(q.title, 36, 610, 408, '800 21px system-ui', '#fff', 25);
  text(`from ${q.giver} · carry ${SEASONS[q.need].icon} ${SEASONS[q.need].name} · pays ${q.pay} gold`,
    36, 672, '600 15px system-ui', '#cdd8ff');
  text('8 districts · 72 quests · 48 landmarks · 16 mounts · 24 puzzles',
    36, 694, '600 13px system-ui', '#8fa3d9');
  // status + controls
  panel(892, 604, 372, 100);
  text(`🪙 ${W.gold} gold   ☀ Day ${W.day}   ${W.mount ? '🐴 ' + W.mount.name : 'on foot'}`,
    912, 634, '800 17px system-ui');
  text('WASD move · click go · F shrine · E mount', 912, 660, '600 14px system-ui', '#cdd8ff');
  text('Q quest · T talk · M map · H help · P pause', 912, 684, '600 14px system-ui', '#cdd8ff');
  if (W.toast && performance.now() < W.toastUntil) {
    ctx.font = '700 17px system-ui';
    const w = Math.min(900, ctx.measureText(W.toast).width + 44);
    panel(640 - w / 2, 104, w, 44);
    text(W.toast, 640, 132, '700 17px system-ui', '#fff', 'center');
  }
  if (W.dialog) {
    panel(340, 500, 600, 118);
    text(`${W.dialog.name} — ${W.dialog.job} of ${W.dialog.home}`, 368, 534, '800 18px system-ui', '#ffd94d');
    wrapText(`“${W.dialog.line}”`, 368, 564, 544, '600 17px system-ui', '#fff', 23);
  }
}

function wrapText(str, x, y, maxW, font, color, lineH) {
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'left';
  const words = str.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); yy += lineH; line = ''; }
    line += word + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
  return yy;
}

export function drawFullMap() {
  ctx.fillStyle = 'rgba(10,14,34,0.88)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text('SEASONFALL VALE — four seasons, one valley', 640, 52, '900 30px system-ui', '#fff', 'center');
  drawMinimap(150, 76, 980, 512, true);
  panel(150, 602, 980, 100);
  questLedgerLines().forEach((line, i) =>
    text(line, 176, 634 + i * 26, i === 0 ? '800 17px system-ui' : '600 16px system-ui',
      i === 0 ? '#ffd94d' : '#fff'));
  text('M / Esc — close', 1100, 690, '600 13px system-ui', '#8fa3d9', 'center');
}

export function drawHelp() {
  ctx.fillStyle = 'rgba(10,14,34,0.82)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(290, 96, 700, 528);
  text('HOW TO PLAY SEASONFALL VALE', 640, 150, '900 28px system-ui', '#fff', 'center');
  const lines = [
    'One valley holds spring, summer, autumn and winter at once.',
    'Your lantern carries one season, and it rewrites the ground around you:',
    '❀ SPRING melts icewalls · ☀ SUMMER dries marshes',
    '🍂 AUTUMN drops leaf bridges · ❄ WINTER freezes lakes solid',
    '',
    'WASD / arrows / click — move        F — adopt season at a shrine (12 shrines)',
    'Q — accept quest (72 quests)          E — ride a mount (16 mounts)',
    'T — talk (96 townsfolk)               M — full map & ledger',
    'H — help · P — pause · 0 — mute',
    '',
    'Cross the valley by carrying the right season: freeze the lake,',
    'melt the icewall, dry the marsh, open all 24 season puzzles.',
    'Progress saves automatically in your browser.',
  ];
  lines.forEach((line, i) => text(line, 640, 196 + i * 32, '600 18px system-ui', '#e8eeff', 'center'));
}
