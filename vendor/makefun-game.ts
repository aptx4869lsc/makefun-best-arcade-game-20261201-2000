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
 * Builds the dossier JSON the judge reads: what the entry ships, its sizes, and the screenshots it
 * can stage. Deterministic: the same tree gives the same bytes every run.
 */
export function buildDossier(outputDir: string, caps: {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}): string {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');

  function walk(dir: string): { files: string[]; bytes: number } {
    const out = { files: [] as string[], bytes: 0 };
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        const sub = walk(full);
        out.files.push(...sub.files.map((f) => `${entry.name}/${f}`));
        out.bytes += sub.bytes;
      } else if (entry.isFile()) {
        out.files.push(entry.name);
        out.bytes += statSync(full).size;
      }
    }
    return out;
  }

  const game = gameDir ? walk(gameDir) : { files: [] as string[], bytes: 0 };
  const shots = shotsDir ? walk(shotsDir) : { files: [] as string[], bytes: 0 };

  return JSON.stringify({
    entry: 'best-arcade-game-20261201-2000',
    game: {
      files: game.files.length,
      bytes: game.bytes,
      max_files: caps.game_max_files,
      max_bytes: caps.game_max_bytes,
    },
    screenshots: {
      files: shots.files,
      bytes: shots.bytes,
      max: caps.screenshots.max,
      max_bytes: caps.screenshots.max_bytes,
    },
    text_max_bytes: caps.text_max_bytes,
    note: 'Neon Breaker: a paddle-and-brick arcade game, plain static files, no network, no dependencies.',
  }, null, 2) + '\n';
}
