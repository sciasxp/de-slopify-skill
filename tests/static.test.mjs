// The scanner on fixtures of each profile, and the skill's independence. No dependency.
// UPDATE=1 node --test tests/static.test.mjs rewrites the expected output: read the diff before keeping it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const SKILL = join(HERE, '..', 'skills', 'de-slopify');
const FIXTURES = join(HERE, 'fixtures');
const read = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
function scan(...args) {
  const r = spawnSync(process.execPath, [join(SKILL, 'scripts', 'scan.mjs'), ...args], { cwd: FIXTURES, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const files = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : n === '.DS_Store' ? [] : [p];
});
const tells = read(join(SKILL, 'references', 'tells.md'));

for (const profile of ['apple', 'android', 'web']) {
  test(`${profile}: the fixture gives the expected candidates`, () => {
    const { code, out } = scan(profile);
    assert.equal(code, 0, out);
    const expected = join(HERE, 'expected', `${profile}.txt`);
    if (process.env.UPDATE) writeFileSync(expected, out);
    assert.equal(out, read(expected));
  });
}

test('several profiles in one run, and the default path', () => {
  assert.match(scan().out, /Scanned: android 1, apple 1, web 2 file/);
  assert.match(scan('web/src/site.css', 'apple/HomeView.swift').out, /Scanned: apple 1, web 1 file/);
});

test('options: a project token, a project card, an exclusion', () => {
  const font = (out) => out.match(/HomeView\.swift:\d+ {2}\[font\] {2}(.*)/)[1];
  assert.match(font(scan('apple').out), /^2 literals/);
  const cards = (out) => out.match(/^card +(\d+)$/m)[1];
  assert.equal(cards(scan('apple').out), '1');
  assert.equal(cards(scan('--card', 'Panel', '--card', 'Row', 'apple').out), '2');
  assert.doesNotMatch(scan('--token', 'fontSize', 'web/src/Home.tsx').out, /\[font\]/);
  assert.doesNotMatch(scan('--exclude', 'site.css', 'web').out, /site\.css/);
});

test('a skipped folder is scanned when it is the path', () => {
  assert.match(scan('apple/Theme').out, /Colors\.swift:1 {2}\[palette\]/);
  assert.match(scan('web/src/tokens').out, /colors\.css:1 {2}\[palette\]/);
});

test('wrong usage and nothing to scan exit 2', () => {
  assert.equal(scan('--nope').code, 2);
  assert.equal(scan('--token').code, 2);
  assert.equal(scan('gone').code, 2);
  const none = scan('../expected');
  assert.equal(none.code, 2);
  assert.match(none.out, /generic profile/);
});

// Unreadable paths cannot be stored in Git: each project is built in a temporary folder and unlocked before removal.
// The text of an --exclude must not be part of the absolute path of that folder.
const CSS = '.a { color: #7c3aed; }\n';
const unlockable = process.platform === 'win32' ? 'Windows does not block reading by permission bits'
  : process.getuid() === 0 ? 'root reads what permission bits forbid' : false;
function project(t, ...names) {
  const dir = mkdtempSync(join(tmpdir(), 'scan-'));
  const locked = [];
  t.after(() => {
    for (const path of locked.reverse()) chmodSync(path, 0o755);
    rmSync(dir, { recursive: true, force: true });
  });
  for (const name of names) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    writeFileSync(join(dir, name), CSS);
  }
  return {
    dir,
    lock(name, mode = 0) { chmodSync(join(dir, name), mode); locked.push(join(dir, name)); },
    run(...args) {
      const r = spawnSync(process.execPath, [join(SKILL, 'scripts', 'scan.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
      return { code: r.status, stdout: r.stdout, stderr: r.stderr };
    },
  };
}
const list = (out, label) => out.match(new RegExp(`^${label}.*?: (.*)$`, 'm'))?.[1].split(', ').sort();
const unread = (out) => list(out, 'Could not be read, so not checked');
const tokens = (out) => list(out, 'Token definitions not scanned');
const candidates = (out) => [...new Set([...out.matchAll(/^(.*?):\d+ {2}\[palette\]/gm)].map((m) => m[1]))].sort();

test('an unreadable folder or file does not stop the scan and is listed', { skip: unlockable }, (t) => {
  const p = project(t, 'a/x.css', 'b.css', 'c.css', 'locked/y.css');
  p.lock('b.css');
  p.lock('locked');
  const { code, stdout, stderr } = p.run('.');
  assert.equal(code, 0, stderr);
  assert.equal(stderr, '');
  assert.deepEqual(candidates(stdout), ['a/x.css', 'c.css']);
  assert.match(stdout, /^Scanned: web 2 file\(s\)\.\nCould not be read, so not checked: .*\nCandidates only:/m);
  assert.deepEqual(unread(stdout), ['b.css', 'locked']);
});

test('a folder that lists but cannot be entered: what the scan would read is listed', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'web/README.md', 'web/lib.min.css', 'web/node_modules/x.css', 'web/theme.ts', 'web/app.css', 'web/sub/z.css');
  symlinkSync(join(p.dir, 'ok.css'), join(p.dir, 'web', 'link.css'));
  p.lock('web', 0o444);
  const { code, stdout, stderr } = p.run('.');
  assert.equal(code, 0, stderr);
  assert.match(stdout, /^Scanned: web 1 file/m);
  assert.deepEqual(unread(stdout), ['web/app.css', 'web/sub']);
  assert.deepEqual(tokens(stdout), ['web/theme.ts']);
});

test('a folder that cannot be entered and holds only what is skipped changes nothing', { skip: unlockable }, (t) => {
  const p = project(t, 'web/README.md', 'web/lib.min.css', 'web/node_modules/x.css');
  p.lock('web', 0o444);
  const none = p.run('.');
  assert.equal(none.code, 2);
  assert.match(none.stderr, /^no SwiftUI, Compose or web source found/);
  writeFileSync(join(p.dir, 'ok.css'), CSS);
  const some = p.run('.');
  assert.equal(some.code, 0, some.stderr);
  assert.equal(unread(some.stdout), undefined);
});

test('an unreadable given path does not stop the readable ones', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'no.css', 'locked/y.css');
  p.lock('no.css');
  p.lock('locked');
  const { code, stdout, stderr } = p.run('locked', 'no.css', 'ok.css');
  assert.equal(code, 0, stderr);
  assert.deepEqual(candidates(stdout), ['ok.css']);
  assert.deepEqual(unread(stdout), ['locked', 'no.css']);
});

test('a given path blocked by its parent folder is unread, not missing', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'shut/in.css');
  p.lock('shut');
  const { code, stdout, stderr } = p.run('shut/in.css', 'ok.css');
  assert.equal(code, 0, stderr);
  assert.doesNotMatch(stdout + stderr, /no such path/);
  assert.deepEqual(unread(stdout), ['shut/in.css']);
});

test('a given path under a file does not exist', () => {
  const { code, out } = scan('web/src/site.css/x', 'apple');
  assert.equal(code, 2);
  assert.match(out, /^no such path: web\/src\/site\.css\/x\n/);
});

test('nothing could be read: exit 2 with the unread paths, nothing on stdout', { skip: unlockable }, (t) => {
  const p = project(t, 'a.css', 'locked/b.css', 'tokens/colors.css');
  p.lock('a.css');
  p.lock('locked');
  const { code, stdout, stderr } = p.run('.');
  assert.equal(code, 2, stderr);
  assert.equal(stdout, '');
  assert.match(stderr, /^Could not be read, so not checked: .*\nUsage: node scan\.mjs .*\n$/);
  assert.deepEqual(unread(stderr), ['a.css', 'locked']);
});

test('what the scan skips anyway is not listed as unread', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'node_modules/x.css', 'lib.min.css', 'notes.md', 'legacy.css', 'tokens/colors.css');
  for (const name of ['node_modules', 'lib.min.css', 'notes.md', 'legacy.css', 'tokens']) p.lock(name);
  const { code, stdout, stderr } = p.run('--exclude', 'legacy', '.');
  assert.equal(code, 0, stderr);
  assert.equal(unread(stdout), undefined);
  assert.deepEqual(tokens(stdout), ['tokens']);
});

test('the token notice cites only what was not scanned, in any order of the paths', () => {
  for (const args of [['web', 'web/src/tokens'], ['web/src/tokens', 'web'], ['web', 'web/src/tokens/colors.css']]) {
    assert.deepEqual(tokens(scan(...args).out), ['web/src/theme.ts'], args.join(' '));
  }
  assert.deepEqual(tokens(scan('web', 'web/src/tokens', '--exclude', 'colors').out), ['web/src/theme.ts']);
});

const caseBlind = existsSync(join(HERE, 'FIXTURES'));
test('a given path typed in another letter case is still the same path', { skip: !caseBlind && 'the file system tells letter cases apart' }, () => {
  for (const paths of [['web', 'web/src/Tokens'], ['web', 'web/src/Tokens/colors.css']]) {
    assert.deepEqual(tokens(scan(...paths).out), ['web/src/theme.ts'], paths.join(' '));
  }
});

test('a blocked path typed through a link takes the form of the walk, so it is listed once', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'web/app.css', 'web/sub/z.css', 'tokens/colors.css', 'tokens/dark.css');
  for (const [name, target] of [['back', '.'], ['alias', 'web/sub'], ['link.css', 'web/app.css'], ['loop.css', 'loop.css']]) {
    symlinkSync(target, join(p.dir, name));
  }
  p.lock('web', 0o444);
  p.lock('tokens', 0o444);
  const { code, stdout, stderr } = p.run('.', 'back/web/app.css', 'alias', 'link.css', 'back/tokens/colors.css', 'loop.css');
  assert.equal(code, 0, stderr);
  assert.deepEqual(unread(stdout), ['loop.css', 'tokens/colors.css', 'web/app.css', 'web/sub']);
  assert.deepEqual(tokens(stdout), ['tokens/dark.css']);
});

test('a given path blocked by its parent folder is left out only when it is a file without a profile', { skip: unlockable }, (t) => {
  const p = project(t, 'ok.css', 'web/README.md', 'web/app.css', 'web/dir.md/z.css', 'shut/notes.md');
  symlinkSync('../ok.css', join(p.dir, 'web', 'link.md'));
  p.lock('web', 0o444);
  p.lock('shut');
  const otherCase = caseBlind ? ['web/readme.MD'] : [];
  const { code, stdout, stderr } = p.run('ok.css', 'web/README.md', ...otherCase, 'web/app.css', 'web/dir.md', 'web/link.md', 'shut/notes.md');
  assert.equal(code, 0, stderr);
  assert.deepEqual(unread(stdout), ['shut/notes.md', 'web/app.css', 'web/dir.md', 'web/link.md']);
});

test('an unreadable token definition given as a path is unread, not a token notice', { skip: unlockable }, (t) => {
  const p = project(t, 'app.css', 'theme.ts');
  p.lock('theme.ts');
  const { code, stdout, stderr } = p.run('.', 'theme.ts');
  assert.equal(code, 0, stderr);
  assert.deepEqual(unread(stdout), ['theme.ts']);
  assert.equal(tokens(stdout), undefined);
});

const TOKEN_TREE = ['app.css', 'tokens/colors.css', 'tokens/dark.css', 'tokens/README.md', 'tokens/lib.min.css', 'tokens/legacy.css',
  'tokens/node_modules/x.css', 'tokens/sub/more.css', 'tokens/sub/theme.ts', 'tokens/themes/a.css', 'tokens/themes/b.css'];

test('a token folder scanned in part: the notice cites the definitions left in it', (t) => {
  const p = project(t, ...TOKEN_TREE);
  for (const paths of [['.', 'tokens/colors.css'], ['tokens/colors.css', '.']]) {
    assert.deepEqual(tokens(p.run(...paths, '--exclude', 'legacy').stdout),
      ['tokens/dark.css', 'tokens/sub/more.css', 'tokens/sub/theme.ts', 'tokens/themes'], paths.join(' '));
  }
  assert.deepEqual(tokens(p.run('.', 'tokens/themes/a.css', '--exclude', 'legacy').stdout),
    ['tokens/colors.css', 'tokens/dark.css', 'tokens/sub/more.css', 'tokens/sub/theme.ts', 'tokens/themes/b.css']);
});

test('a token folder with a path given inside and nothing scanned stays cited', (t) => {
  const p = project(t, 'app.css', 'tokens/colors.css', 'tokens/README.md');
  assert.deepEqual(tokens(p.run('.', 'tokens/README.md').stdout), ['tokens']);
  assert.deepEqual(tokens(p.run('.', 'tokens/colors.css', '--exclude', 'colors').stdout), ['tokens']);
});

test('a token folder or subfolder that cannot be listed stays in the token notice', { skip: unlockable }, (t) => {
  const p = project(t, 'app.css', 'tokens/colors.css', 'tokens/sub/more.css');
  p.lock('tokens/sub');
  const part = p.run('.', 'tokens/colors.css');
  assert.equal(part.code, 0, part.stderr);
  assert.deepEqual(tokens(part.stdout), ['tokens/sub']);
  assert.equal(unread(part.stdout), undefined);
  p.lock('tokens', 0o111);
  const whole = p.run('.', 'tokens/colors.css');
  assert.equal(whole.code, 0, whole.stderr);
  assert.deepEqual(candidates(whole.stdout), ['app.css', 'tokens/colors.css']);
  assert.deepEqual(tokens(whole.stdout), ['tokens']);
  assert.equal(unread(whole.stdout), undefined);
});

test('an option followed by another option has no value', () => {
  for (const [option, next] of [['--token', '--card'], ['--card', '--exclude'], ['--exclude', '--token']]) {
    const { code, out } = scan(option, next, 'Panel', 'apple');
    assert.equal(code, 2, out);
    assert.match(out, new RegExp(`^${option} needs a value\nUsage: `));
  }
});

test('a value that starts with -- and is not an option is accepted', (t) => {
  const p = project(t, 'card.css', 'card--large.css');
  const excluded = p.run('--exclude', '--large', '.');
  assert.equal(excluded.code, 0, excluded.stderr);
  assert.deepEqual(candidates(excluded.stdout), ['card.css']);
  const named = p.run('--token', '--brand', '.');
  assert.equal(named.code, 0, named.stderr);
});

test('there are 18 tells, each complete, and the scanner uses only their labels', async () => {
  const sections = tells.split(/^### /m).slice(1);
  assert.equal(sections.length, 18);
  sections.forEach((s, i) => {
    assert.ok(s.startsWith(`${i + 1}. `), s.slice(0, 40));
    for (const part of ['Looks like', 'Why', 'Exempt', 'Fix']) assert.ok(s.includes(`**${part}**:`), `${s.split('\n')[0]}: ${part}`);
  });
  const labels = new Set([...tells.matchAll(/^### .*$/gm)].flatMap(([h]) => [...h.matchAll(/`\[([\w-]+)\]`/g)].map((m) => m[1])));
  const used = new Set(['card']);
  for (const p of ['apple', 'android', 'web']) {
    const { default: rules } = await import(`../skills/de-slopify/scripts/rules/${p}.mjs`);
    for (const r of [...rules.lines, ...rules.literals, ...rules.blocks]) used.add(r.tell);
  }
  assert.deepEqual([...used].sort(), [...labels].sort());
});

test('the skill names no other skill, agent, private project, personal path or agent tool', () => {
  const banned = /humanizer|docsite|craft-ui|architecture-review|impeccable|liquid-glass|swiftui-review|ios-design|rocketsim|skillshare|claude|codex|gemini|opencode|subagent|AskUserQuestion|DSCard|panel.?flow|\/Users\/|\/home\/|~\//i;
  for (const file of files(SKILL)) {
    read(file).split('\n').forEach((line, i) => {
      assert.ok(!banned.test(line), `${relative(SKILL, file)}:${i + 1}: ${line.trim().slice(0, 120)}`);
    });
  }
});

test('links stay inside the skill and exist; scripts import only Node and each other', () => {
  for (const file of files(SKILL)) {
    if (file.endsWith('.md')) {
      for (const [, link] of read(file).matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
        const target = resolve(dirname(file), link);
        assert.ok(!relative(SKILL, target).startsWith('..') && existsSync(target), `${relative(SKILL, file)} -> ${link}`);
      }
    }
    if (file.endsWith('.mjs')) {
      for (const [, name] of read(file).matchAll(/^import .* from '([^']+)'/gm)) assert.match(name, /^(node:|\.\/)/);
    }
  }
});
