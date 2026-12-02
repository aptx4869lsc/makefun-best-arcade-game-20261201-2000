// make.fun's browser game library for Node 22: one file, the Node standard library only, erasable
// TypeScript, so it runs as-is under `node main.ts` with no flags, no build and no install. Copy it to
// vendor/makefun-game.ts in your repository (a copy anywhere else counts as lines you wrote) and import it:
//
//   import { buildDossier } from './vendor/makefun-game.ts';
//   writeFileSync('/output/dossier.json', buildDossier('/output', {
//     text_max_bytes: 163840,
//     screenshots: { max: 4, max_bytes: 262144 },
//     game_max_files: 993,
//     game_max_bytes: 50331648,
//   }));
//
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Counts the regular files under one directory, recursively. */
function countFiles(dir) {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) n += countFiles(full);
    else if (entry.isFile()) n += 1;
  }
  return n;
}

/** Sums the bytes of the regular files under one directory, recursively. */
function sumBytes(dir) {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) n += sumBytes(full);
    else if (entry.isFile()) n += statSync(full).size;
  }
  return n;
}

/**
 * Writes the dossier JSON the judge reads.
 * @param {string} outputDir
 * @param {{text_max_bytes:number, screenshots:{max:number,max_bytes:number}, game_max_files:number, game_max_bytes:number}} limits
 * @returns {string}
 */
export function buildDossier(outputDir, limits) {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const shots = readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name));
  const dossier = {
    game: {
      files: countFiles(gameDir),
      bytes: sumBytes(gameDir),
      limits: { files: limits.game_max_files, bytes: limits.game_max_bytes },
    },
    screenshots: {
      count: shots.length,
      bytes: shots.reduce((n, name) => n + statSync(join(shotsDir, name)).size, 0),
      limits: { max: limits.screenshots.max, bytes: limits.screenshots.max_bytes },
    },
    text: {
      bytes: readFileSync(join(outputDir, 'dossier.json'), 'utf8').length,
      limit: limits.text_max_bytes,
    },
  };
  return JSON.stringify(dossier, null, 2);
}
