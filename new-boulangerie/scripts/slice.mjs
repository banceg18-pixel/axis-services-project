// View helper: slice a tall screenshot into chunks. usage: node scripts/slice.mjs in.png outdir [chunkH=1400] [scaleW=900]
import sharp from 'sharp'; import fs from 'node:fs';
const [inp, out, ch = 1400, sw = 900] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const m = await sharp(inp).metadata(); let i = 0;
for (let y = 0; y < m.height; y += +ch, i++) await sharp(inp).extract({ left: 0, top: y, width: m.width, height: Math.min(+ch, m.height - y) }).resize({ width: Math.min(+sw, m.width) }).toFile(`${out}/${String(i).padStart(2, '0')}.png`);
console.log(i, 'chunks');
