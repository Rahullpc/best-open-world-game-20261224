// Quests: Q accepts the offered quest; arrive at its landmark carrying the
// right season to complete it and get paid. Ledger lives on the full map.
import { QUESTS, SEASONS } from './data.js';
import { Lantern } from './seasons.js';
import { W, toast, saveGame } from './world.js';
import { coinSound } from './audio.js';

export function offeredQuest() { return QUESTS[W.offeredQuest % QUESTS.length]; }

export function acceptQuest() {
  if (W.activeQuest) { toast(`Already carrying: ${W.activeQuest.title}`); return false; }
  W.activeQuest = offeredQuest();
  toast(`Quest accepted — ${W.activeQuest.title} · carry ${SEASONS[W.activeQuest.need].name} · pays ${W.activeQuest.pay} gold`);
  return true;
}

export function updateQuestCompletion() {
  const q = W.activeQuest;
  if (!q) return;
  const near = Math.hypot(q.x - W.player.x, q.y - W.player.y) < 85;
  if (near && Lantern.carried === q.need) {
    W.gold += q.pay; W.doneQuests.add(q.id); W.activeQuest = null;
    W.offeredQuest = (q.id + 1) % QUESTS.length;
    toast(`Quest complete: ${q.title} · +${q.pay} gold from ${q.giver}`);
    coinSound(); saveGame();
  } else if (near) {
    toast(`${q.dest} needs ${SEASONS[q.need].name} in your lantern — find a ${SEASONS[q.need].name.toLowerCase()} shrine`);
  }
}

export function questLedgerLines() {
  const lines = [`Gold ${W.gold} · Day ${W.day} · Quests done ${W.doneQuests.size}/72 · Puzzles open ${W.openedPuzzles}/24`];
  if (W.activeQuest) lines.push(`Active: ${W.activeQuest.title} (carry ${SEASONS[W.activeQuest.need].name}, ${W.activeQuest.pay} gold)`);
  const q = offeredQuest();
  lines.push(`Next offered: ${q.title} — from ${q.giver} of ${q.from}`);
  return lines;
}
