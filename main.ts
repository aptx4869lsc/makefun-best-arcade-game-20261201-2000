// A working best-game-01 entry (Node 22, standard library only): the game is this directory's
// game/ folder, plain static files a desktop browser loads offline (game/index.html and its ES
// modules, no library and no network request), and the program hands it in. It copies game/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library.
import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKFUN_OUTPUT_DIR || '/output';

const gameDir = resolve(here, 'game');
const shotsDir = resolve(here, 'screenshots');
const outGame = join(outputDir, 'game');
const outShots = join(outputDir, 'screenshots');

mkdirSync(outputDir, { recursive: true });
cpSync(gameDir, outGame, { recursive: true });
cpSync(shotsDir, outShots, { recursive: true });

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);

console.log(`game -> ${outGame}`);
console.log(`screenshots -> ${outShots}`);
console.log(`dossier -> ${join(outputDir, 'dossier.json')}`);
