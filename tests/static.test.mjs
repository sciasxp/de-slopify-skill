// The scanner on fixtures of each profile, and the skill's independence. No dependency.
// UPDATE=1 node --test tests/static.test.mjs rewrites the expected output: read the diff before keeping it.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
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
