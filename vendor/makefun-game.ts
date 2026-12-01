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
// buildDossier reads game/ and screenshots/ from the output directory and writes dossier.json's bytes:
// a Game block (Source files, Vendored files, Assets and Totals lines), then the sources, each under a
// heading with its path, lines and bytes. Source means every .html, .js, .mjs, .css, .glsl, .vert, .frag,
// .wgsl or .json file under game/ that is not under a directory named vendor and is not named *.min.js,
// *.min.mjs or *.min.css; everything else under game/ is a vendored file or an asset.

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

function walk(dir: string, base: string, out: string[]): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) walk(full, rel, out);
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

const SOURCE_EXT = new Set(['.html', '.js', '.mjs', '.css', '.glsl', '.vert', '.frag', '.wgsl', '.json']);
const VENDORED = /\.(min\.js|min\.mjs|min\.css)$/;

function isSource(path: string): boolean {
  const parts = path.split('/');
  if (parts.some((part) => part === 'vendor')) return false;
  const ext = extname(path);
  if (VENDORED.test(path)) return false;
  return SOURCE_EXT.has(ext);
}

function readText(path: string): string {
  return readFileSync(path, 'utf8');
}

function countLines(text: string): number {
  return text.split('\n').length;
}

export function buildDossier(outputDir: string, options: DossierOptions): string {
  const gameDir = join(outputDir, 'game');
  const shotsDir = join(outputDir, 'screenshots');
  const all = walk(gameDir, '', []);
  const sources = all.filter(isSource).sort();
  const vendored = all.filter((path) => !isSource(path)).sort();
  const assets = vendored.filter((path) => !/\.(js|mjs|css|html)$/i.test(extname(path)));

  const lines: string[] = [];
  const sourceBytes = sources.reduce((sum, path) => sum + statSync(join(gameDir, path)).size, 0);
  lines.push(`Source files: ${sources.length} (${sourceBytes} bytes)`);
  for (const path of vendored) {
    lines.push(`Vendored file: ${path} (${statSync(join(gameDir, path)).size} bytes)`);
  }
  const byExt = new Map<string, { count: number; bytes: number }>();
  for (const path of assets) {
    const ext = extname(path) || '(no extension)';
    const entry = byExt.get(ext) ?? { count: 0, bytes: 0 };
    entry.count += 1;
    entry.bytes += statSync(join(gameDir, path)).size;
    byExt.set(ext, entry);
  }
  for (const [ext, entry] of [...byExt.entries()].sort()) {
    lines.push(`Asset ${ext}: ${entry.count} (${entry.bytes} bytes)`);
  }
  const totalBytes = all.reduce((sum, path) => sum + statSync(join(gameDir, path)).size, 0);
  lines.push(`Totals: ${all.length} files (${totalBytes} bytes)`);

  const body: string[] = [];
  let used = 0;
  for (const path of sources) {
    const text = readText(join(gameDir, path));
    const bytes = Buffer.byteLength(text, 'utf8');
    if (used + bytes > options.text_max_bytes) break;
    body.push(`## ${path} (${countLines(text)} lines, ${bytes} bytes)\n${text}`);
    used += bytes;
  }
  if (used < options.text_max_bytes && sources.length > body.length) {
    body.push(`Left out: ${sources.length - body.length} whole files (${sources.slice(body.length).reduce((sum, p) => sum + statSync(join(gameDir, p)).size, 0)} bytes)`);
  }

  const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  const shotLines = shots.map((name) => `- ${name}`);

  return `${lines.join('\n')}\n\n${body.join('\n\n')}\n\nScreenshots:\n${shotLines.join('\n')}\n`;
}
