// Townsfolk: 96 named NPCs walking routes around their home districts.
// T talks to the nearest one; mounts are ridden with E.
import { NPCS, MOUNTS } from './data.js';
import { W, toast } from './world.js';

export function npcPosition(npc, t) {
  const a = npc.phase + t * 0.00016;
  return { x: npc.x + Math.cos(a) * npc.radius, y: npc.y + Math.sin(a * 1.3) * npc.radius * 0.62 };
}

export function talkToNearestNpc(t) {
  let best = null;
  for (const npc of NPCS) {
    const p = npcPosition(npc, t);
    const d = Math.hypot(p.x - W.player.x, p.y - W.player.y);
    if (d < 120 && (!best || d < best.d)) best = { npc, d };
  }
  if (!best) { toast('No one close enough to talk to — walk up to a townsfolk and press T'); return false; }
  W.dialog = { name: best.npc.name, job: best.npc.job, home: best.npc.home, line: best.npc.line };
  return true;
}

export function toggleMount() {
  if (W.mount) { toast(`You step down from ${W.mount.name}`); W.mount = null; return true; }
  let best = null;
  for (const m of MOUNTS) {
    const d = Math.hypot(m.x - W.player.x, m.y - W.player.y);
    if (d < 130 && (!best || d < best.d)) best = { m, d };
  }
  if (!best) { toast('No mount nearby — horses, sleds, boats and balloons wait in every district'); return false; }
  W.mount = best.m;
  toast(`Riding ${best.m.name} — speed ×${best.m.speed}, carries ${best.m.capacity}, best on ${best.m.terrain}`);
  return true;
}
