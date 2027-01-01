#!/usr/bin/env node
// Finds UI problems that a plain text search can catch. No dependencies, Node 18+.
// Usage: node check-slop.mjs [--strict] [--json] <file or folder>...
// Exit code: 1 with any `error` finding (or any finding with --strict), 2 on bad usage.
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const MARKUP = /\.(svelte|tsx|jsx|vue|html|astro)$/;
const STYLES = /\.(svelte|vue|html|astro|css|scss|less)$/;
const ALL = /\.(svelte|tsx|jsx|vue|html|astro|css|scss|less)$/;
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage', 'out', 'vendor']);

export const RULES = [
  {
    id: 'disabled-cta',
    level: 'error',
    ext: MARKUP,
    msg: 'control disabled by validation: let people press it and explain what is missing',
    re: /(?<![\w-])(?:aria-)?disabled\s*=\s*(?:\{\s*!|"\s*!)/g,
    bad: '<Button disabled={!valid}>Save</Button>',
    ok: '<Button loading={saving}>Save</Button>',
  },
  {
    id: 'shadow-none-in-list',
    level: 'error',
    ext: STYLES,
    msg: '`none` inside a list of shadows drops the whole declaration: use 0 0 0 0 transparent',
    // Skips whole parentheses, up to three deep: var(--ring, none) is a valid fallback, not a list with none.
    re: /box-shadow:(?:[^;{}()]|\((?:[^;{}()]|\((?:[^;{}()]|\([^;{}()]*\))*\))*\))*(?:,\s*none\b|\bnone\s*,)/g,
    bad: 'box-shadow: inset 0 0 0 1px red, none;',
    ok: 'box-shadow: inset 0 0 0 1px red, 0 0 0 0 transparent;',
  },
  {
    id: 'vague-button',
    level: 'error',
    ext: MARKUP,
    msg: 'the button does not say what it does: use verb + object',
    re: /<button\b(?:[^>]|=>)*>\s*(?:ok|submit|click here|aceptar|enviar)\s*<\/button>/gi,
    bad: '<button type="submit">Submit</button>',
    ok: '<button type="submit">Create invoice</button>',
  },
  {
    id: 'focus-removed',
    level: 'review',
    ext: ALL,
    msg: 'focus outline removed: check that another visible focus style replaces it',
    re: /outline:\s*(?:none|0)\s*[;}"']|(?<![\w-])outline-none(?![\w-])/g,
    bad: 'button:focus { outline: none; }',
    ok: 'button:focus-visible { outline: 2px solid var(--focus); }',
  },
  {
    id: 'literal-color',
    level: 'review',
    ext: STYLES,
    msg: 'literal color in a style: use a token',
    // A custom property that defines a token is where literals belong.
    re: /(?<![\w-])(?:color|background|background-color|border|border-color|fill|stroke|box-shadow|outline)\s*:\s*[^;{}]*?(?:#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|rgba?\(|hsla?\()/gi,
    bad: '.card { border-color: rgba(0, 0, 0, 0.1); }',
    ok: ':root { --color-border: #e5e5e5; } .card { border-color: var(--color-border); }',
  },
  {
    id: 'generic-loading',
    level: 'review',
    ext: MARKUP,
    msg: 'generic loading text: use a skeleton on first load, or say what is loading',
    re: />\s*(?:loading|cargando|please wait)\s*(?:\.{3}|…)?\s*</gi,
    bad: '<p>Loading...</p>',
    ok: '<p role="status">Loading sales for March</p>',
  },
  {
    id: 'stock-gradient',
    level: 'review',
    ext: MARKUP,
    msg: 'purple gradient: keep it only if it is the brand',
    re: /(?<![\w-])from-(?:purple|violet|indigo|fuchsia)-\d+(?:\/\d+)?\b[^"'`]*\bto-(?:blue|indigo|purple|violet|pink|cyan|fuchsia)-\d+/g,
    bad: '<div class="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500">',
    ok: '<div class="bg-surface">',
  },
  {
    id: 'gradient-text',
    level: 'review',
    ext: ALL,
    msg: 'gradient text: hard to read and a common generic look',
    re: /(?<![\w-])(?:-webkit-)?background-clip:\s*text|(?<![\w-])bg-clip-text(?![\w-])/g,
    bad: '<h1 class="bg-clip-text text-transparent">Hello</h1>',
    ok: '<h1 class="text-strong">Hello</h1>',
  },
  {
    id: 'emoji-icon',
    level: 'review',
    ext: MARKUP,
    msg: 'emoji used as an icon: use the icon set of the project',
    re: /<(?:h[1-6]|button)\b(?:[^>]|=>)*>\s*\p{Emoji_Presentation}/giu,
    bad: '<h2>🚀 Fast setup</h2>',
    ok: '<h2>Set up in two steps</h2>',
  },
];

// Keeps the length and the line breaks, so positions still match the original file.
const blank = (text) => text.replace(/[^\n]/g, ' ');

export function checkText(text, file) {
  const lines = text.split('\n');
  const source = text.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/<!--[\s\S]*?-->/g, blank);
  const findings = [];
  for (const rule of RULES) {
    if (!rule.ext.test(file)) continue;
    for (const match of source.matchAll(rule.re)) {
      const line = source.slice(0, match.index).split('\n').length;
      const nearby = `${lines[line - 2] ?? ''}\n${lines[line - 1]}`;
      if (nearby.includes(`un-slop-ignore ${rule.id}`)) continue;
      findings.push({ id: rule.id, level: rule.level, file, line, msg: rule.msg });
    }
  }
  return findings;
}

async function* walk(target) {
  if (!(await stat(target)).isDirectory()) return yield target;
  for (const entry of await readdir(target, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else if (entry.isFile()) yield full;
  }
}

async function main(args) {
  const unknown = args.find((arg) => arg.startsWith('--') && !['--strict', '--json'].includes(arg));
  const targets = args.filter((arg) => !arg.startsWith('--'));
  if (unknown || !targets.length) {
    console.error(`${unknown ? `Unknown option ${unknown}\n` : ''}Usage: node check-slop.mjs [--strict] [--json] <file or folder>...`);
    return 2;
  }
  const findings = [];
  let files = 0;
  for (const target of targets) {
    for await (const file of walk(target)) {
      if (!ALL.test(file)) continue;
      files += 1;
      findings.push(...checkText(await readFile(file, 'utf8'), file));
    }
  }
  const errors = findings.filter((finding) => finding.level === 'error').length;
  if (args.includes('--json')) console.log(JSON.stringify({ files, findings }, null, 2));
  else {
    findings.sort((a, b) => a.level.localeCompare(b.level) || a.file.localeCompare(b.file) || a.line - b.line);
    for (const f of findings) console.log(`${f.level.padEnd(6)} ${f.id}  ${f.file}:${f.line}  ${f.msg}`);
    console.log(`\n${files} files, ${errors} errors, ${findings.length - errors} to review`);
  }
  return errors || (args.includes('--strict') && findings.length) ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    return 2;
  });
}
