// Senja Rescue — entry program (Node 22, standard library only).
//
// The game itself lives in game/ as plain static files (index.html plus ES
// modules, no library, no network request) and the screenshots in
// screenshots/. This program hands both in: it copies them beside the output
// directory and writes dossier.json — the summary the judge reads — with the
// vendored make.fun library in vendor/makefun-game.ts.
//
// Run it the way the grader does, or locally with an output stand-in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game by serving game/ with any static file server, e.g.
//   python3 -m http.server --directory game 8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: at most 4 screenshots of 256 KiB each, a
// bounded game tree, and a dossier text budget the outline must fit.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Preflight, so a local run fails loudly instead of handing in a shell:
// the game must have its index.html and the screenshots must be 3 or 4
// images within the size cap (the first by name is the cover).
const shotsDir = join(here, 'screenshots');
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => /\.(jpe?g|png)$/i.test(name)).sort()
  : [];
if (!existsSync(join(here, 'game', 'index.html')) || shots.length < 3 || shots.length > caps.screenshots.max) {
  console.error(`preflight: expected game/index.html and 3-4 screenshots, found ${shots.length} screenshot(s)`);
  process.exit(1);
}
for (const shot of shots) {
  const bytes = statSync(join(shotsDir, shot)).size;
  if (bytes > caps.screenshots.max_bytes) {
    console.error(`preflight: screenshots/${shot} is ${bytes} bytes, over the ${caps.screenshots.max_bytes} cap`);
    process.exit(1);
  }
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`Senja Rescue handed in: game/ + ${shots.length} screenshots (${shots[0]} is the cover), dossier.json ${dossier.length} bytes`);
} catch (err) {
  if (err instanceof DossierError) {
    // The grader keeps a run's output from you, so say plainly what was
    // refused and let a local run be where it gets read and fixed.
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
