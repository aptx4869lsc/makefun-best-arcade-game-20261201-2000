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
// buildDossier reads game/ and screenshots/ from the output directory and writes the dossier JSON the
// judge reads: the Game block (source files, vendored files, assets and totals), then each source
// file's text under a heading with its path, lines and bytes. Source means every .html, .js, .mjs,
// .css, .glsl, .vert, .frag, .wgsl or .json file under game/ that is not under a directory named
// vendor and is not named *.min.js, *.min.mjs or *.min.css; everything else is vendored or an asset.
export interface DossierOptions {
  text_max_bytes: number;
  screenshots: { max: number; max_bytes: number };
  game_max_files: number;
  game_max_bytes: number;
}

export interface DossierFile {
  path: string;
  lines: number;
  bytes: number;
  text: string;
}

export interface Dossier {
  game: {
    source_files: { count: number; bytes: number };
    vendored_files: { path: string; bytes: number }[];
    assets: { ext: string; count: number; bytes: number }[];
    totals: { files: number; bytes: number };
  };
  sources: DossierFile[];
  omitted: { files: number; bytes: number };
}

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const SOURCE_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.glsl', '.vert', '.frag', '.wgsl', '.json']);
const VENDORED_SUFFIXES = ['.min.js', '.min.mjs', '.min.css'];
const TEXT_ENCODING = 'utf8';

function walk(dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile()) out.push(full);
  }
}

function isSource(path: string): boolean {
  const base = path.split(sep).pop() ?? path;
  if (base.startsWith('vendor') || path.includes(`${sep}vendor${sep}`)) return false;
  for (const suffix of VENDORED_SUFFIXES) if (base.endsWith(suffix)) return false;
  const ext = base.slice(base.lastIndexOf('.'));
  return SOURCE_EXTENSIONS.has(ext);
}

export function buildDossier(outputDir: string, options: DossierOptions): string {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const all: string[] = [];
  walk(gameDir, all);
  all.sort();

  const sources: DossierFile[] = [];
  const vendored: { path: string; bytes: number }[] = [];
  const assets = new Map<string, { count: number; bytes: number }>();
  let sourceBytes = 0;
  let totalBytes = 0;

  for (const file of all) {
    const info = statSync(file);
    const rel = relative(gameDir, file).split(sep).join('/');
    totalBytes += info.size;
    if (isSource(file)) {
      sourceBytes += info.size;
      sources.push({ path: rel, lines: 0, bytes: info.size, text: '' });
    } else if (VENDORED_SUFFIXES.some(s => rel.endsWith(s)) || rel.includes('/vendor/')) {
      vendored.push({ path: rel, bytes: info.size });
    } else {
      const ext = rel.includes('.') ? rel.slice(rel.lastIndexOf('.')) : '(no ext)';
      const bucket = assets.get(ext) ?? { count: 0, bytes: 0 };
      bucket.count += 1;
      bucket.bytes += info.size;
      assets.set(ext, bucket);
    }
  }

  let budget = options.text_max_bytes;
  const omitted = { files: 0, bytes: 0 };
  for (const source of sources) {
    const text = readFileSync(join(gameDir, source.path), TEXT_ENCODING) as string;
    source.lines = text.split('\n').length;
    source.text = text;
    if (Buffer.byteLength(text, TEXT_ENCODING) > budget) {
      omitted.files += 1;
      omitted.bytes += source.bytes;
      source.text = '';
      source.lines = 0;
      budget = 0;
    } else {
      budget -= Buffer.byteLength(text, TEXT_ENCODING);
    }
  }

  const dossier: Dossier = {
    game: {
      source_files: { count: sources.length, bytes: sourceBytes },
      vendored_files: vendored,
      assets: [...assets.entries()].map(([ext, value]) => ({ ext, ...value })).sort((a, b) => a.ext.localeCompare(b.ext)),
      totals: { files: all.length, bytes: totalBytes },
    },
    sources,
    omitted,
  };
  return `${JSON.stringify(dossier, null, 2)}\n`;
}
