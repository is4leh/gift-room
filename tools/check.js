// Checks for missing files, script errors and incomplete translations.
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const problems = [];
const need = (ref, from) => { if (!fs.existsSync(path.join(root, from, ref))) problems.push(`Missing file: ${ref}`); };

for (const m of read('index.html').matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) need(m[1], '.');
for (const m of read('assets/css/styles.css').matchAll(/url\(([^)]+)\)/g)) need(m[1], 'assets/css');
for (const f of fs.readdirSync(path.join(root, 'assets/js'))) {
  try { new vm.Script(read(`assets/js/${f}`)); } catch (e) { problems.push(`${f}: ${e.message}`); }
}

const ctx = vm.createContext({});
const get = (file, name) => vm.runInContext(`${read(file)};${name}`, ctx);
const I18N = get('assets/js/i18n.js', 'I18N'), PRODUCTS = get('assets/js/products.js', 'PRODUCTS');
for (const [lang, t] of Object.entries(I18N)) {
  for (const key of Object.keys(I18N.en)) if (!t[key]) problems.push(`${lang}: missing "${key}"`);
  if (t.jokes.length !== I18N.en.jokes.length) problems.push(`${lang}: needs ${I18N.en.jokes.length} jokes`);
  for (const p of PRODUCTS) if (!p.name[lang]) problems.push(`${lang}: missing name for ${p.asin}`);
}
for (const p of PRODUCTS) if (p.image && !/^https?:/.test(p.image)) need(p.image, '.');

const ids = PRODUCTS.map(p => p.asin);
if (new Set(ids).size !== ids.length) problems.push('Duplicate product code in products.js');
vm.runInContext(read('assets/js/ideas.js'), ctx);
for (const list of ['ODDITIES', 'THEMES', 'OBJECTS']) {
  const rows = vm.runInContext(list, ctx);
  if (rows.some(r => r.length !== 4 || r.some(v => !v))) problems.push(`${list}: every row needs emoji and three languages`);
  if (new Set(rows.map(r => r[1])).size !== rows.length) problems.push(`${list}: duplicate entry`);
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('All checks passed.');
