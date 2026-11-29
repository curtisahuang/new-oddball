// Sanity checks for content and code layout. Run from the project root:
//   node scripts/check-content.mjs
// Exits with an error if anything is wrong, so it can also run before a deploy.

import { readFileSync, readdirSync, statSync } from 'fs';
import { join, dirname, relative, basename } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const ok = (msg) => console.log(`  ok  ${msg}`);
const fail = (msg) => problems.push(msg);

// ---------- Word banks ----------
console.log('Word banks');
const { COMMON_GROUPS, WORD_PACKS, CATEGORIES } = await import(pathToFileURL(join(root, 'src/words/index.js')));

function checkBank(name, byCategory) {
  for (const [cat, groups] of Object.entries(byCategory)) {
    if (!CATEGORIES.includes(cat)) fail(`${name}: unknown category "${cat}"`);
    if (!groups.length) fail(`${name}: category "${cat}" is empty`);
    for (const g of groups) if (g.length < 2) fail(`${name}: group needs 2+ words: ${JSON.stringify(g)}`);
  }
}
checkBank('common', COMMON_GROUPS);

for (const [code, pack] of Object.entries(WORD_PACKS)) {
  checkBank(code, pack.groups);
  const groups = [...Object.values(COMMON_GROUPS), ...Object.values(pack.groups)].flat();
  const seen = new Map();
  for (const word of groups.flat()) {
    const key = word.toLowerCase();
    if (seen.has(key)) fail(`${code}: "${word}" appears more than once (common + ${code})`);
    seen.set(key, true);
  }
  ok(`${code}: ${groups.length} groups, no repeated words`);
}

// ---------- Translations ----------
console.log('Translations');
// Load the per-language files directly (src/i18n/index.js needs a browser).
const langFiles = readdirSync(join(root, 'src/i18n')).filter((f) => f !== 'index.js');
const langs = Object.fromEntries(
  await Promise.all(langFiles.map(async (f) => [basename(f, '.js'), (await import(pathToFileURL(join(root, 'src/i18n', f)))).default]))
);
const placeholders = (s) => (typeof s === 'string' ? [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',') : '');
const en = langs.en;
const neededKeys = [
  ...Object.keys(en),
  ...CATEGORIES.map((c) => `cat.${c}`),
  ...Object.keys(WORD_PACKS).map((r) => `region.${r}`),
];
for (const [code, strings] of Object.entries(langs)) {
  const missing = neededKeys.filter((k) => !(k in strings));
  const extra = Object.keys(strings).filter((k) => !(k in en));
  const badVars = Object.keys(en).filter((k) => k in strings && placeholders(en[k]) !== placeholders(strings[k]));
  if (missing.length) fail(`${code}: missing ${missing.join(', ')}`);
  if (extra.length) fail(`${code}: not in English: ${extra.join(', ')}`);
  if (badVars.length) fail(`${code}: {placeholders} differ from English in ${badVars.join(', ')}`);
  if (!missing.length && !extra.length && !badVars.length) ok(`${code}: ${Object.keys(strings).length} strings`);
}

// ---------- Paths ----------
// Hosts like Vercel are case-sensitive even though macOS isn't, so every import and
// every file referenced from index.html must match a real file name exactly.
console.log('Paths');
function existsExactly(path) {
  const parts = relative(root, path).split(/[\\/]/);
  let dir = root;
  for (const part of parts) {
    let entries;
    try {
      entries = readdirSync(dir);
    } catch (e) {
      return false;
    }
    if (!entries.includes(part)) return false;
    dir = join(dir, part);
  }
  return statSync(dir).isFile();
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.js') ? [p] : [];
  });

let imports = 0;
for (const file of walk(join(root, 'src'))) {
  for (const [, spec] of readFileSync(file, 'utf8').matchAll(/^\s*import\s[^'"]*['"](\.[^'"]+)['"]/gm)) {
    imports++;
    if (!existsExactly(join(dirname(file), spec))) fail(`${relative(root, file)}: import "${spec}" doesn't match a file exactly`);
  }
}
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:href|src)="([^"#:]+)"/g)].map((m) => m[1]);
for (const ref of refs) if (!existsExactly(join(root, ref))) fail(`index.html: "${ref}" doesn't match a file exactly`);
ok(`${imports} imports and ${refs.length} index.html references all match real files`);

// ---------- Result ----------
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll good!');
