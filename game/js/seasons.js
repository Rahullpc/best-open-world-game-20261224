// The season lantern: the season you carry rewrites the ground around you.
// Adopt a season at one of 12 shrines (F); puzzles open only for their season.
import { SEASONS, SHRINES, PUZZLES } from './data.js';

export const Lantern = { carried: 'spring', auraRadius: 150 };

export function nearestShrine(player, maxDist = 110) {
  let best = null;
  for (const s of SHRINES) {
    const d = Math.hypot(s.x - player.x, s.y - player.y);
    if (d < maxDist && (!best || d < best.d)) best = { shrine: s, d };
  }
  return best?.shrine ?? null;
}

// F at a shrine: swap the carried season for the shrine's season.
export function adoptSeasonAtShrine(player, toast, chime) {
  const shrine = nearestShrine(player);
  if (!shrine) { toast('Stand at a season shrine and press F to change your lantern'); return false; }
  if (Lantern.carried === shrine.season) {
    toast(`Your lantern already carries ${SEASONS[shrine.season].name}`); return false;
  }
  Lantern.carried = shrine.season;
  toast(`${shrine.name}: your lantern now carries ${SEASONS[shrine.season].name} — it ${SEASONS[shrine.season].verb}`);
  chime(shrine.season);
  return true;
}

// Walking into a puzzle with the right season opens it for good.
export function updateSeasonPuzzles(player, toast, chime, onOpen) {
  for (const p of PUZZLES) {
    if (p.open) continue;
    if (Math.hypot(p.x - player.x, p.y - player.y) < 105 && Lantern.carried === p.need) {
      p.open = true;
      toast(`${p.name} opens — ${SEASONS[p.need].name} in your lantern did it`);
      chime(p.need); onOpen(p);
    }
  }
}

export function puzzleHint(player) {
  for (const p of PUZZLES) {
    if (!p.open && Math.hypot(p.x - player.x, p.y - player.y) < 130 && Lantern.carried !== p.need)
      return `${p.name} needs ${SEASONS[p.need].name} in your lantern`;
  }
  return null;
}
