// SEASONFALL VALE — game loop and input. One valley, four seasons at once:
// carry the season across the river and winter melts into spring.
import { WORLD, COUNTS, DISTRICTS, QUESTS, LANDMARKS, MOUNTS, PUZZLES, NPCS, SHRINES } from './data.js';
import { W, blockedAt, loadGame, saveGame, toast } from './world.js';
import { Lantern, adoptSeasonAtShrine, updateSeasonPuzzles, puzzleHint } from './seasons.js';
import { acceptQuest, updateQuestCompletion } from './quests.js';
import { talkToNearestNpc, toggleMount } from './npc.js';
import { drawWorld, drawHud, drawFullMap, drawHelp, VIEW } from './render.js';
import { unlockAudio, seasonChime, toggleMute } from './audio.js';

const cv = document.getElementById('game');
const keys = new Set();
let clickTarget = null, lastHint = '';

loadGame();
W.camera.x = W.player.x; W.camera.y = W.player.y;
toast('Carry winter across the lake — press Q for your first quest, F at a shrine changes your season');

addEventListener('keydown', e => {
  unlockAudio();
  const k = e.key.toLowerCase();
  keys.add(k); clickTarget = null;
  if (k === 'q') acceptQuest();
  else if (k === 'f') { if (adoptSeasonAtShrine(W.player, toast, seasonChime)) saveGame(); }
  else if (k === 'e') toggleMount();
  else if (k === 't') talkToNearestNpc(performance.now());
  else if (k === 'm') W.mapOpen = !W.mapOpen;
  else if (k === 'h') W.help = !W.help;
  else if (k === 'p') W.paused = !W.paused;
  else if (k === '0') toast(toggleMute() ? 'Sound off' : 'Sound on');
  else if (k === 'escape') { W.mapOpen = false; W.help = false; W.dialog = null; }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
cv.addEventListener('pointerdown', e => {
  unlockAudio();
  const r = cv.getBoundingClientRect();
  const sx = (e.clientX - r.left) / r.width * VIEW.w, sy = (e.clientY - r.top) / r.height * VIEW.h;
  clickTarget = { x: W.camera.x + (sx - VIEW.w / 2) / W.camera.zoom,
                  y: W.camera.y + (sy - VIEW.h / 2) / W.camera.zoom };
});

function updatePlayer(dt) {
  let dx = 0, dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (!dx && !dy && clickTarget) {
    dx = clickTarget.x - W.player.x; dy = clickTarget.y - W.player.y;
    if (Math.hypot(dx, dy) < 14) { clickTarget = null; dx = dy = 0; }
  }
  const len = Math.hypot(dx, dy);
  W.player.moving = len > 0;
  if (!len) return;
  const speed = 265 * (W.mount ? W.mount.speed : 1);
  const stepX = dx / len * speed * dt, stepY = dy / len * speed * dt;
  if (!blockedAt(W.player.x + stepX, W.player.y)) W.player.x += stepX;
  if (!blockedAt(W.player.x, W.player.y + stepY)) W.player.y += stepY;
  if (dx) W.player.face = dx > 0 ? 1 : -1;
  W.player.walkPhase += dt * 11;
  if (W.mount) { W.mount.x = W.player.x; W.mount.y = W.player.y; }
}

let last = performance.now(), saveTimer = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!W.paused && !W.mapOpen && !W.help) {
    updatePlayer(dt);
    W.timeOfDay = (W.timeOfDay + dt / 240) % 1;
    if (W.timeOfDay < dt / 240) W.day++;
    updateSeasonPuzzles(W.player, toast, seasonChime, () => { W.openedPuzzles++; saveGame(); });
    updateQuestCompletion();
    const hint = puzzleHint(W.player);
    if (hint && hint !== lastHint) { toast(hint); lastHint = hint; }
    if (!hint) lastHint = '';
    saveTimer += dt;
    if (saveTimer > 6) { saveTimer = 0; saveGame(); }
  }
  // camera eases after the hero, clamped to the valley
  if (!W.cameraLock) {
    const tx = Math.min(WORLD.w - 500, Math.max(500, W.player.x));
    const ty = Math.min(WORLD.h - 330, Math.max(330, W.player.y));
    W.camera.x += (tx - W.camera.x) * 0.08;
    W.camera.y += (ty - W.camera.y) * 0.08;
  }
  drawWorld(now);
  if (W.mapOpen) drawFullMap();
  else { drawHud(now); if (W.help) drawHelp(); }
  if (W.paused) {
    const ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(10,14,34,0.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = '#fff'; ctx.font = '900 44px system-ui';
    ctx.textAlign = 'center'; ctx.fillText('PAUSED — P to resume', 640, 372);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Hooks for automated playtests and screenshot scenes.
window.__seasonfall = { W, Lantern, COUNTS, DISTRICTS, QUESTS, LANDMARKS, MOUNTS,
  PUZZLES, NPCS, SHRINES,
  teleport(x, y) { W.player.x = x; W.player.y = y; W.camera.x = x; W.camera.y = y; },
  setZoom(z) { W.camera.zoom = z; },
  setCamera(x, y, z) { W.camera.x = x; W.camera.y = y; if (z) W.camera.zoom = z; W.cameraLock = true; },
  setCarried(season) { Lantern.carried = season; },
  clearToast() { W.toast = ''; W.toastUntil = 0; W.dialog = null; } };
