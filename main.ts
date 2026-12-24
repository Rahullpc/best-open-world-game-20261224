// SEASONFALL VALE hand-in (Node 22, standard library only).
// The game is the static site under game/ — plain HTML/CSS/ES modules, no
// library, no network request: one valley holding spring, summer, autumn
// and winter at once, crossed by carrying the right season in your lantern.
// This program copies game/ and screenshots/ beside it into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output) and writes dossier.json
// with the vendored make.fun library, so the judge reads exactly these files.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots')))
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps: 160 KiB of source text in the dossier, at most 4
// screenshots of 256 KiB, at most 993 entries / 48 MiB under game/.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`SEASONFALL VALE dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else throw err;
}
