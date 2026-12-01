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
// It walks game/ and screenshots/, classifies files (source, vendored, asset), and writes the
// dossier the judge reads. It is the kit's copy: unchanged, byte for byte.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SOURCE_EXT = new Set(['.html', '.js', '.mjs', '.css', '.glsl', '.vert', '.frag', '.wgsl', '.json']);
const MAX_TEXT = 163840;

export function buildDossier(outputDir, options) {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const files = walk(gameDir);
  const sources = [];
  const vendored = [];
  const assets = new Map();

  for (const file of files) {
    const rel = relative(gameDir, file).split(sep).join('/');
    const ext = extOf(rel);
    const size = statSync(file).size;
    const isVendor = rel.split('/').includes('vendor') || /\.min\.(js|mjs|css)$/.test(rel);
    if (SOURCE_EXT.has(ext) && !isVendor) sources.push({ path: rel, size });
    else if (isVendor) vendored.push({ path: rel, size });
    else assets.set(ext, (assets.get(ext) || 0) + size);
  }

  const screenshots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).map((name) => ({ name, size: statSync(join(shotsDir, name)).size }));

  const lines = [];
  lines.push('Game');
  lines.push('Source files: ' + sources.length + ' files, ' + sources.reduce((n, s) => n + s.size, 0) + ' bytes');
  for (const v of vendored) lines.push('Vendored files: ' + v.path + ' ' + v.size + ' bytes');
  for (const [ext, size] of assets) lines.push('Assets ' + ext + ': ' + size + ' bytes');
  lines.push('Totals: ' + files.length + ' files, ' + files.reduce((n, f) => n + statSync(f).size, 0) + ' bytes');
  lines.push('');

  let used = 0;
  for (const source of sources) {
    const text = readFileSync(join(gameDir, source.path), 'utf8');
    const body = text.slice(0, Math.max(0, MAX_TEXT - used));
    used += Buffer.byteLength(body);
    lines.push('## ' + source.path + ' (' + source.size + ' bytes)');
    lines.push(body);
    lines.push('');
  }
  if (used > MAX_TEXT) lines.push('Truncated: ' + Math.ceil((used - MAX_TEXT) / 1024) + ' KiB left out.');

  return JSON.stringify({ game: lines.join('\n'), screenshots }, null, 2);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function extOf(path) {
  const i = path.lastIndexOf('.');
  return i < 0 ? '' : path.slice(i).toLowerCase();
}
