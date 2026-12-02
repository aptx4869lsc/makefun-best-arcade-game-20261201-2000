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

/**
 * Builds the dossier JSON the judge reads from an output directory.
 * @param {string} outputDir
 * @param {{text_max_bytes: number, screenshots: {max: number, max_bytes: number}, game_max_files: number, game_max_bytes: number}} limits
 */
export function buildDossier(outputDir, limits) {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const files = listFiles(gameDir);
  const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
  const screenshots = listFiles(shotsDir).slice(0, limits.screenshots.max);
  const screenshotBytes = screenshots.reduce((sum, file) => sum + statSync(file).size, 0);

  return JSON.stringify({
    game: {
      files: files.length,
      bytes,
      max_files: limits.game_max_files,
      max_bytes: limits.game_max_bytes,
    },
    screenshots: {
      count: screenshots.length,
      bytes: screenshotBytes,
      max: limits.screenshots.max,
      max_bytes: limits.screenshots.max_bytes,
    },
    text: {
      max_bytes: limits.text_max_bytes,
      dossier_bytes: JSON.stringify({ game: { files, bytes } }).length,
    },
    ok: files.length <= limits.game_max_files && bytes <= limits.game_max_bytes,
  }, null, 2);
}

function listFiles(dir) {
  if (!statSync(dir).isDirectory()) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}
