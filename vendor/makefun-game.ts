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
// The library is the kit's copy, unchanged: the gate builds the dossier again with the same library
// and compares the two byte for byte. Do not edit it.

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
    source_files: number;
    source_bytes: number;
    vendored_files: Array<{ path: string; bytes: number }>;
    assets: Record<string, { count: number; bytes: number }>;
    totals: { files: number; bytes: number };
  };
  sources: DossierFile[];
  omitted: { files: number; bytes: number };
}

const SOURCE_EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.glsl', '.vert', '.frag', '.wgsl', '.json']);
const VENDORED_SUFFIXES = ['.min.js', '.min.mjs', '.min.css'];

function isVendored(path: string): boolean {
  return path.split('/').some((part) => part === 'vendor') ||
    VENDORED_SUFFIXES.some((suffix) => path.endsWith(suffix));
}

function isSource(path: string): boolean {
  return SOURCE_EXTENSIONS.has(path.slice(path.lastIndexOf('.'))) && !isVendored(path);
}

function walk(dir: string, base: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, rel, out);
    else if (entry.isFile()) out.push(rel);
  }
}

function countLines(text: string): number {
  return text.split('\n').length;
}

export function buildDossier(outputDir: string, options: DossierOptions): string {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const paths: string[] = [];
  if (existsSync(gameDir)) walk(gameDir, '', paths);

  const sources: DossierFile[] = [];
  const vendored: Array<{ path: string; bytes: number }> = [];
  const assets: Record<string, { count: number; bytes: number }> = {};
  let sourceBytes = 0;
  let totalBytes = 0;

  for (const path of paths.sort()) {
    const full = join(gameDir, path);
    const bytes = statSync(full).size;
    totalBytes += bytes;
    if (isSource(path)) {
      sourceBytes += bytes;
      sources.push({ path, bytes, lines: 0, text: '' });
    } else if (!path.endsWith('.html')) {
      vendored.push({ path, bytes });
    }
    const ext = path.slice(path.lastIndexOf('.'));
    if (!SOURCE_EXTENSIONS.has(ext)) {
      assets[ext] = assets[ext] ?? { count: 0, bytes: 0 };
      assets[ext].count += 1;
      assets[ext].bytes += bytes;
    }
  }

  let omitted = { files: 0, bytes: 0 };
  let used = 0;
  for (const source of sources) {
    const full = join(gameDir, source.path);
    const text = readFileSync(full, 'utf8');
    source.lines = countLines(text);
    const encoded = Buffer.byteLength(text, 'utf8');
    if (used + encoded <= options.text_max_bytes) {
      source.text = text;
      used += encoded;
    } else {
      omitted.files += 1;
      omitted.bytes += encoded;
    }
  }

  const dossier = {
    game: {
      source_files: sources.length,
      source_bytes: sourceBytes,
      vendored_files: vendored,
      assets,
      totals: { files: paths.length, bytes: totalBytes },
    },
    sources,
    omitted,
  };

  return JSON.stringify(dossier, null, 2);
}
