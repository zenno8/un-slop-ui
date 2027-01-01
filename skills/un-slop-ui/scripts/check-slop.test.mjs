import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { RULES, checkText } from './check-slop.mjs';

const script = fileURLToPath(new URL('./check-slop.mjs', import.meta.url));
const ids = (text, file = 'a.vue') => checkText(text, file).map((finding) => finding.id);

for (const rule of RULES) {
  test(`${rule.id} finds its bad example and accepts its good one`, () => {
    assert.ok(ids(rule.bad).includes(rule.id));
    assert.ok(!ids(rule.ok).includes(rule.id));
  });
}

test('reports the right line', () => {
  assert.equal(checkText('a {\n  top: 0;\n  box-shadow: 0 0 1px red, none;\n}', 'a.css')[0].line, 3);
});

test('ignores comments and keeps the line numbers after them', () => {
  const css = '/* box-shadow: 0 0 1px red, none;\n*/\n.a { box-shadow: none, 0 0 1px red; }';
  const found = checkText(css, 'a.css').filter((finding) => finding.id === 'shadow-none-in-list');
  assert.deepEqual(found.map((finding) => finding.line), [3]);
});

test('none inside parentheses is a fallback, not part of the list of shadows', () => {
  const found = (value) => ids(`a { box-shadow: ${value}; }`, 'a.css').includes('shadow-none-in-list');
  for (const value of ['var(--ring, none)', '0 0 1px red, var(--ring, none)', 'var(--a, var(--b, none)), 0 0 1px red', 'none'])
    assert.ok(!found(value), value);
  for (const value of [
    'var(--ring, none), none',
    'none, var(--ring, none)',
    '0 0 4px rgb(0 0 0 / 10%), none',
    '0 0 4px rgb(0 0 0 / calc(var(--alpha) * 1%)), none',
    'inset 0 0 1px red,\n    none',
  ])
    assert.ok(found(value), value);
});

test('a comment on the same line or the line above silences one rule only', () => {
  const line = '<Button disabled={!ready} class="outline-none">Save</Button>';
  assert.deepEqual(ids(`<!-- un-slop-ignore disabled-cta -->\n${line}`), ['focus-removed']);
  assert.deepEqual(ids(`${line} <!-- un-slop-ignore focus-removed -->`), ['disabled-cta']);
});

test('reads Vue bindings and arrow functions inside attributes', () => {
  assert.deepEqual(ids('<Button :disabled="!valid">Save</Button>'), ['disabled-cta']);
  assert.deepEqual(ids('<button onClick={() => send()}>Submit</button>', 'a.tsx'), ['vague-button']);
});

test('does not read style rules in files without styles', () => {
  assert.deepEqual(ids('const css = "box-shadow: 0 0 1px red, none;"', 'a.tsx'), []);
});

test('exit codes: 0 clean, 1 with errors or --strict, 2 on bad usage', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'un-slop-'));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' }).status;
  try {
    writeFileSync(path.join(dir, 'ok.css'), '.a { color: var(--text); }');
    mkdirSync(path.join(dir, 'node_modules'));
    writeFileSync(path.join(dir, 'node_modules', 'x.html'), '<button>OK</button>');
    assert.equal(run(dir), 0);
    writeFileSync(path.join(dir, 'look.css'), '.a { color: #123456; }');
    assert.equal(run(dir), 0);
    assert.equal(run('--strict', dir), 1);
    writeFileSync(path.join(dir, 'bad.html'), '<button>OK</button>');
    assert.equal(run(dir), 1);
    assert.equal(run(), 2);
    assert.equal(run('--nope', dir), 2);
    assert.equal(run(path.join(dir, 'missing')), 2);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
