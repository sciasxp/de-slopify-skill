// Read-only scan for the mechanical tells of references/tells.md. It nominates candidates; judging them is the audit.
// Usage:  node scan.mjs [--token NAME]... [--card NAME]... [--exclude TEXT]... [path ...]     (default path: .)
// Output: file:line  [tell]  snippet, then a count per tell. Literal values come as one line per file and tell.
//         The summary names the paths that could not be read and the token definitions that were not scanned.
// Exit:   0 scanned, with or without candidates; 2 wrong usage, nothing to scan or nothing that could be read.
import { lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve, sep } from 'node:path';
import android from './rules/android.mjs';
import apple from './rules/apple.mjs';
import web from './rules/web.mjs';

const PROFILES = { apple, android, web };
const SKIP_DIR = /^(\..+|node_modules|bower_components|vendor|pods|carthage|deriveddata|build|dist|out|coverage|storybook-static|venv|site-packages|tests?|__tests__|e2e|androidtest\w*|test(debug|release|fixtures)|.+[-_]tests?)$/i;
const SKIP_CAMEL = /[a-z\d]Tests$/;
const TOKEN_NAME = /^(design-?)?(tokens?|themes?)$/i;
const SKIP_FILE = /\.(min|test|spec|stories|config|d)\.\w+$/i;

function usage(message) {
  console.error(`${message}\nUsage: node scan.mjs [--token NAME]... [--card NAME]... [--exclude TEXT]... [path ...]`);
  process.exit(2);
}

const options = { token: [], card: [], exclude: [] };
const paths = [];
for (let i = 2; i < process.argv.length; i++) {
  const arg = process.argv[i];
  if (!arg.startsWith('--')) { paths.push(arg); continue; }
  const list = options[arg.slice(2)];
  if (!list) usage(`unknown option: ${arg}`);
  const value = process.argv[++i];
  if (!value || (value.startsWith('--') && Object.hasOwn(options, value.slice(2)))) usage(`${arg} needs a value`);
  list.push(value);
}
if (!paths.length) paths.push('.');

const here = realpathSync(process.cwd());
const shown = (path) => (relative(here, path) || path).split(sep).join('/');
const profileOf = (path) => Object.keys(PROFILES).find((p) => PROFILES[p].extensions.includes(extname(path).toLowerCase()));

// All four hold absolute paths.
const found = new Set();
const unread = new Set();
const given = new Set();
const tokenPaths = new Set();
// The listing brings each entry's type, which still answers when the entry itself cannot be examined.
const list = (folder) => readdirSync(folder, { withFileTypes: true });
// A blocked path cannot be resolved whole. Its links are still followed as far as permissions allow, so that it
// takes the form a walk gives it. `followed` stops a cycle of links.
function physical(path, followed = new Set()) {
  try { return realpathSync(path); } catch {}
  if (path === dirname(path)) return path;
  const next = join(physical(dirname(path), followed), basename(path));
  if (followed.has(next)) return next;
  try {
    const target = resolve(dirname(next), readlinkSync(next));
    followed.add(next);
    return physical(target, followed);
  } catch { return next; }
}
// The parent's listing may still give the type of a blocked path: a file without a profile would not be read anyway.
// Letter case is ignored, as some file systems do.
function neverRead(path) {
  if (profileOf(path)) return false;
  const name = basename(path).toLowerCase();
  try {
    const same = list(dirname(path)).filter((e) => e.name.toLowerCase() === name);
    return same.length > 0 && same.every((e) => e.isFile());
  } catch { return false; }
}
function walk(path, explicit, entry, into = found, failed = unread) {
  let stat;
  try {
    if (explicit) given.add(path = realpathSync(path));
    stat = lstatSync(path);
  } catch (error) {
    if (explicit) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') usage(`no such path: ${path}`);
      path = physical(resolve(path));
      if (neverRead(path)) return;
    }
    stat = entry;
  }
  if (options.exclude.some((x) => shown(path).includes(x))) return;
  if (!stat) { failed.add(path); return; }
  if (stat.isDirectory()) {
    const name = basename(path);
    if (!explicit && (SKIP_DIR.test(name) || SKIP_CAMEL.test(name))) return;
    if (!explicit && TOKEN_NAME.test(name)) { tokenPaths.add(path); return; }
    let entries;
    try { entries = list(path); } catch { failed.add(path); return; }
    for (const child of entries) walk(join(path, child.name), false, child, into, failed);
  } else if (stat.isFile() && profileOf(path)) {
    if (!explicit && SKIP_FILE.test(path)) return;
    if (!explicit && TOKEN_NAME.test(basename(path, extname(path)))) { tokenPaths.add(path); return; }
    into.add(path);
  }
}
for (const p of paths) walk(p, true);
const files = [...found].sort();
if (!files.length && !unread.size) usage('no SwiftUI, Compose or web source found: use the generic profile');

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (names) => new RegExp(names.length ? `(?<![\\w-])(?:${names.map(escape).join('|')})(?![\\w-])` : '(?!)');
const projectToken = word(options.token);
const projectCard = new RegExp(options.card.length ? `<?\\b(?:${options.card.map(escape).join('|')})\\b(?=\\s*[({]|[\\s/>])` : '(?!)');

// A color whose hue is indigo to violet and is not nearly gray.
function violet(hex) {
  const h = hex.length < 6 ? [...hex.slice(0, 3)].map((c) => c + c).join('') : hex.slice(0, 6);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b), delta = max - Math.min(r, g, b);
  if (delta < 0.25) return false;
  const hue = max === r ? 60 * (((g - b) / delta) % 6) : max === g ? 60 * ((b - r) / delta + 2) : 60 * ((r - g) / delta + 4);
  return ((hue + 360) % 360) >= 235 && ((hue + 360) % 360) <= 290;
}

const counts = {};
const perProfile = {};
for (const file of files) {
  const name = profileOf(file);
  const profile = PROFILES[name];
  let original;
  try { original = readFileSync(file, 'utf8'); } catch { unread.add(file); continue; }
  perProfile[name] = (perProfile[name] ?? 0) + 1;
  // Comments become blanks, so line numbers hold. Strings are matched first and kept, but a template string may hold CSS.
  const blank = (s) => s.replace(/[^\n]/g, ' ');
  const source = original.replace(profile.comments, (m, comment) =>
    (comment !== undefined ? blank(m) : m[0] === '`' ? m.replace(/\/\*[\s\S]*?\*\//g, blank) : m));
  const lines = source.split('\n');
  const shownLines = original.split('\n');
  const hits = [];
  const hit = (n, tell, text = shownLines[n - 1]) => {
    if (!hits.some((h) => h.n === n && h.tell === tell)) hits.push({ n, tell, text: text.trim().slice(0, 100) });
  };
  const lineAt = (index) => source.slice(0, index).split('\n').length;

  const literals = {};
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    const near = lines.slice(Math.max(0, i - 3), i + 1).join('\n');
    for (const rule of profile.lines) {
      if (rule.match.test(line) && !rule.unless?.test(line) && (!rule.near || rule.near.test(near)) && !rule.unlessNear?.test(near)) hit(i + 1, rule.tell);
    }
    for (const m of line.matchAll(profile.hex)) if (violet(m[1])) hit(i + 1, 'palette');
    if (profile.token.test(line) || projectToken.test(line)) return;
    for (const { tell, match, inner } of profile.literals) {
      for (const m of line.matchAll(match)) {
        const text = m.slice(1).find((g) => g !== undefined) ?? '';
        for (const value of inner ? [...text.matchAll(inner)].map((v) => v[1]) : [text]) {
          const entry = (literals[tell] ??= { n: i + 1, count: 0, values: new Set() });
          entry.count++;
          entry.values.add(value);
        }
      }
    }
  });
  for (const [tell, { n, count, values }] of Object.entries(literals)) {
    const sorted = [...values].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
    hits.push({ n, tell, text: `${count} literal${count === 1 ? '' : 's'}: ${sorted.slice(0, 16).join(', ')}${sorted.length > 16 ? ', ...' : ''}` });
  }
  for (const { tell, match, unlessFile, once } of profile.blocks) {
    if (unlessFile?.test(source)) continue;
    for (const m of source.matchAll(match)) { hit(lineAt(m.index), tell); if (once) break; }
  }
  const cards = [...source.matchAll(new RegExp(`${profile.card.source}|${projectCard.source}`, 'g'))].map((m) => lineAt(m.index));
  for (const n of cards) if (profile.loop.test(lines.slice(Math.max(0, n - 4), n).join('\n'))) hit(n, 'card');
  if (cards.length >= 4) hits.push({ n: cards[0], tell: 'card', text: `${cards.length} cards in this file: check for one per element` });

  for (const { n, tell, text } of hits.sort((a, b) => a.n - b.n || a.tell.localeCompare(b.tell))) {
    console.log(`${shown(file)}:${n}  [${tell}]  ${text}`);
    counts[tell] = (counts[tell] ?? 0) + 1;
  }
}

const notRead = unread.size ? `Could not be read, so not checked: ${[...unread].map(shown).join(', ')}` : '';
if (notRead && !Object.keys(perProfile).length) usage(notRead);

// A token folder with something scanned or unread inside gives way to the definitions left in it, found by the
// rules of a walk. The set grows while it is read, so a nested token folder gets the same treatment.
// A given path keeps the letter case it was typed in, so both sides are compared by the names on disk.
const real = (path) => { try { return realpathSync.native(path); } catch { return path; } };
const seen = new Set([...found, ...unread].map(real));
const asked = new Set([...given].map(real));
for (const folder of tokenPaths) {
  const inside = real(folder) + sep;
  if (![...seen].some((path) => path.startsWith(inside))) continue;
  let entries;
  try { entries = list(folder); } catch { continue; }
  tokenPaths.delete(folder);
  for (const child of entries) walk(join(folder, child.name), false, child, tokenPaths, tokenPaths);
}
const unscanned = [...tokenPaths].filter((path) => !asked.has(real(path)) && !seen.has(real(path)));

console.log('\n--- candidates by tell ---');
const rows = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
console.log(rows.length ? rows.map(([tell, n]) => `${tell.padEnd(12)} ${n}`).join('\n') : 'none');
console.log(`Scanned: ${Object.entries(perProfile).map(([p, n]) => `${p} ${n}`).join(', ')} file(s).`);
if (notRead) console.log(notRead);
if (unscanned.length) console.log(`Token definitions not scanned, read them for tells 7, 8, 13 and 14: ${unscanned.map(shown).join(', ')}`);
console.log('Candidates only: classify each one. Tells 10, 11, 15 and 18 are never listed here.');
