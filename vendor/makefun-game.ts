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
 * Builds the dossier JSON the judge reads: the tree's file count and byte total, the game
 * folder's, the screenshots' and the text files' sizes, and the screenshots' names.
 * @param {string} outputDir
 * @param {{text_max_bytes: number, screenshots: {max: number, max_bytes: number}, game_max_files: number, game_max_bytes: number}} limits
 */
export function buildDossier(outputDir, limits) {
  const walk = (dir) => {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else out.push({ path: full, bytes: statSync(full).size });
    }
    return out;
  };

  const files = walk(outputDir);
  const game = files.filter((f) => f.path.startsWith(join(outputDir, 'game')));
  const shots = files.filter((f) => f.path.startsWith(join(outputDir, 'screenshots')));
  const text = files.filter((f) => f.bytes <= limits.text_max_bytes && /\.(md|json|txt|js|ts|html)$/.test(f.path));

  return {
    output_dir: outputDir,
    limits,
    totals: {
      files: files.length,
      bytes: files.reduce((sum, f) => sum + f.bytes, 0),
    },
    game: {
      files: game.length,
      bytes: game.reduce((sum, f) => sum + f.bytes, 0),
      within_caps: game.length <= limits.game_max_files && game.reduce((sum, f) => sum + f.bytes, 0) <= limits.game_max_bytes,
    },
    screenshots: {
      count: shots.length,
      names: shots.map((f) => f.path.split(/[\\/]/).pop()),
      within_caps: shots.length <= limits.screenshots.max && shots.every((f) => f.bytes <= limits.screenshots.max_bytes),
    },
    text_files: text.map((f) => ({ path: f.path, bytes: f.bytes })),
  };
}
