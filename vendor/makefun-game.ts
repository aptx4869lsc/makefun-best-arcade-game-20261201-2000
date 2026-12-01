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
import { join, relative, sep } from 'node:path';

const SOURCE_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.glsl', '.vert', '.frag', '.wgsl', '.json']);
const VENDORED_SUFFIXES = ['.min.js', '.min.mjs', '.min.css'];

export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface DossierFile {
  path: string;
  bytes: number;
  lines: number;
  text: string;
}

export interface Dossier {
  game: {
    source_files: { count: number; bytes: number };
    vendored_files: Array<{ path: string; bytes: number }>;
    assets: Record<string, { count: number; bytes: number }>;
    totals: { count: number; bytes: number };
  };
  sources: DossierFile[];
  text_left_out?: { files: number; bytes: number };
}

function walk(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const paths: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) paths.push(...walk(full));
    else if (entry.isFile()) paths.push(full);
  }
  return paths;
}

function isVendored(path: string): boolean {
  const relativePath = relative(process.cwd(), path).split(sep).join('/');
  const parts = relativePath.split('/');
  return parts.includes('vendor') || VENDORED_SUFFIXES.some((suffix) => relativePath.endsWith(suffix));
}

function isSource(path: string): boolean {
  const relativePath = relative(process.cwd(), path).split(sep).join('/');
  const parts = relativePath.split('/');
  if (parts.includes('vendor')) return false;
  if (VENDORED_SUFFIXES.some((suffix) => relativePath.endsWith(suffix))) return false;
  return SOURCE_EXTENSIONS.has(relativePath.slice(relativePath.lastIndexOf('.')));
}

function countLines(text: string): number {
  return text.split('\n').length;
}

export function buildDossier(outputDir: string, options: DossierOptions): string {
  const gameDir = join(outputDir, 'game');
  const screenshotsDir = join(outputDir, 'screenshots');
  const files = walk(gameDir);
  const sources: DossierFile[] = [];
  const vendored: Array<{ path: string; bytes: number }> = [];
  const assets: Record<string, { count: number; bytes: number }> = {};
  let sourceBytes = 0;
  let totalBytes = 0;

  for (const file of files.sort()) {
    const relativePath = relative(gameDir, file).split(sep).join('/');
    const bytes = statSync(file).size;
    totalBytes += bytes;
    if (isSource(file)) {
      sourceBytes += bytes;
      sources.push({ path: relativePath, bytes, lines: 0, text: readFileSync(file, 'utf8') });
    } else if (isVendored(file)) {
      vendored.push({ path: relativePath, bytes });
    } else {
      const ext = relativePath.slice(relativePath.lastIndexOf('.') + 1).toLowerCase();
      assets[ext] = assets[ext] || { count: 0, bytes: 0 };
      assets[ext].count += 1;
      assets[ext].bytes += bytes;
    }
  }

  for (const source of sources) source.lines = countLines(source.text);

  const screenshots = walk(screenshotsDir)
    .filter((file) => statSync(file).isFile())
    .map((file) => relative(screenshotsDir, file).split(sep).join('/'))
    .sort();

  const dossier: Dossier = {
    game: {
      source_files: { count: sources.length, bytes: sourceBytes },
      vendored_files: vendored,
      assets,
      totals: { count: files.length, bytes: totalBytes },
    },
    sources,
  };

  return JSON.stringify(dossier, null, 2);
}
