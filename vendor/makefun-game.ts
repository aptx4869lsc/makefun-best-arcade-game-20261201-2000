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

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface Dossier {
  game: { files: number; bytes: number };
  screenshots: { count: number; bytes: number };
  texts: { count: number; bytes: number };
  limits: DossierOptions;
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

export function buildDossier(outputDir: string, limits: DossierOptions): string {
  const gameFiles = walk(join(outputDir, 'game'));
  const shots = walk(join(outputDir, 'screenshots')).filter((f) => /\.(png|jpe?g)$/i.test(f));
  const texts = walk(outputDir).filter((f) => /\.(md|txt|json)$/i.test(f) && !f.includes('dossier.json'));

  const dossier: Dossier = {
    game: {
      files: gameFiles.length,
      bytes: gameFiles.reduce((sum, f) => sum + statSync(f).size, 0),
    },
    screenshots: {
      count: Math.min(shots.length, limits.screenshots.max),
      bytes: shots.reduce((sum, f) => sum + statSync(f).size, 0),
    },
    texts: {
      count: texts.length,
      bytes: texts.reduce((sum, f) => sum + statSync(f).size, 0),
    },
    limits,
  };

  return JSON.stringify(dossier, null, 2);
}
