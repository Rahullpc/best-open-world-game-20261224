// TILTVALE — entry program (Node 22, standard library only).
// The whole valley is a seesaw: haul counterweights to tilt the world,
// reverse its rivers and roll its gates open. This program hands the game
// in: it copies game/ and screenshots/ from beside this file to /output
// (MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, unchanged from the
// kit. The game itself is plain static files under game/ — index.html plus
// js/data.js, tilt.js, audio.js, world.js, render.js, main.js and
// css/style.css — played offline in desktop Chrome, keyboard and mouse,
// with no network request and no library.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the dossier bytes; the rest
// refuse an entry the scorer would refuse (over 4 screenshots or one over
// 256 KiB, over 993 game entries, over 48 MiB of game files, long paths).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('TILTVALE: game/ + screenshots/ copied, dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('TILTVALE: buildDossier refuses this entry: ' + err.message);
  process.exitCode = 1;
}
