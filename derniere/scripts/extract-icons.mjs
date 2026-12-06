import fs from 'node:fs';
const c = fs.readFileSync('.source-snapshots/style.css', 'utf8');
// Match: .name(:before|:after){ ... content:"\eXXX" ... }
const re = /\.([a-z0-9_-]+)(?::(?:before|after))?\s*\{[^}]*content\s*:\s*["']\\([0-9a-fA-F]{2,5})["'][^}]*\}/g;
let m;
const rows = new Map();
while ((m = re.exec(c))) {
  if (!rows.has(m[1])) rows.set(m[1], m[2]);
}
console.log('icon-content rules:', rows.size);
for (const [name, code] of rows) console.log(name, '= U+' + code.toUpperCase());
