import fs from 'node:fs';
import path from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function flattenInto(value, prefix, row, columns) {
  for (const key of Object.keys(value)) {
    const name = prefix ? prefix + '.' + key : key;
    const v = value[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flattenInto(v, name, row, columns);
    } else {
      columns.add(name);
      row.set(name, v === null ? '' : typeof v === 'string' ? v : JSON.stringify(v));
    }
  }
}

const NEEDS_QUOTE = /[",\n\r]/;
function cell(s) {
  if (NEEDS_QUOTE.test(s)) {
    return '"' + s.replaceAll('"', '""') + '"';
  }
  return s;
}

fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(inDir)) {
  if (!name.endsWith('.in')) continue;
  const text = fs.readFileSync(path.join(inDir, name), 'utf8');
  const data = JSON.parse(text);
  const columns = new Set();
  const rows = [];
  for (const item of data) {
    const row = new Map();
    if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
      flattenInto(item, '', row, columns);
    }
    rows.push(row);
  }
  const cols = [...columns].sort();
  const lines = [cols.map(cell).join(',')];
  for (const row of rows) {
    lines.push(cols.map((c) => cell(row.get(c) ?? '')).join(','));
  }
  fs.writeFileSync(path.join(outDir, name.slice(0, -3) + '.out'), lines.join('\n') + '\n');
}
