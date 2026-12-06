import fs from 'node:fs';
let h = fs.readFileSync('.source-snapshots/pages/home/rendered.html', 'utf8');
// Each service is an <a class="dienst dienst--X"> ... <svg ...>...</svg> ... <span/label>
const start = h.indexOf('diensten diensten--active');
const seg = h.slice(start, start + 60000);
// Extract each <a ... class="dienst ...">...</a>
const anchors = [...seg.matchAll(/<a\s+href="([^"]+)"\s+class="dienst[^"]*"[\s\S]*?<\/a>/g)];
console.log('dienst anchors:', anchors.length);
const map = { '/acheter/': 'kopen', '/vendre/': 'verkopen', '/vente-aux-encheres/': 'veiling' };
for (const a of anchors) {
  const href = a[1];
  const svgMatch = a[0].match(/<svg[\s\S]*?<\/svg>/);
  if (!svgMatch) continue;
  let svg = svgMatch[0].replace(/<!--\?xml[\s\S]*?\?-->/g, '').trim();
  const label = (a[0].match(/<span[^>]*>([\s\S]*?)<\/span>/) || [])[1]?.replace(/<[^>]+>/g, '').trim();
  const name = map[href] || href.replace(/[^a-z]/gi, '');
  fs.writeFileSync(`public/icons/service-${name}.svg`, svg);
  console.log(`saved service-${name}.svg  (href=${href}, label=${label || '?'}, ${svg.length}b)`);
}
