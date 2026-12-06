// Télécharge les images libres de droit de QuickConso (Unsplash) dans
// public/assets/images. Lancer : node scripts/download-images.mjs
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "..", "public", "assets", "images");

const base = (id) => `https://images.unsplash.com/photo-${id}`;
const SCENE = "?auto=format&fit=crop&w=1600&q=80";
const PORTRAIT = "?auto=format&fit=crop&crop=faces&w=800&h=1000&q=80";

const MAP = {
  "person-lea.jpg": base("1494790108377-be9c29b29330") + PORTRAIT,
  "person-manon.jpg": base("1573497019940-1c28c88b4f3e") + PORTRAIT,
  "person-chloe.jpg": base("1573496359142-b8d87734a5a2") + PORTRAIT,
  "person-karim.jpg": base("1518574095400-c75c9b094daa") + PORTRAIT,
  "person-yanis.jpg": base("1500648767791-00dcc994a43e") + PORTRAIT,

  "pret-personnel.jpg": base("1522199755839-a2bacb67c546") + SCENE,
  "pret-auto.jpg": base("1533558701576-23c65e0272fb") + SCENE,
  "pret-travaux.jpg": base("1562259949-e8e7689d7828") + SCENE,
  "pret-projets.jpg": base("1539635278303-d4002c07eae3") + SCENE,
  "rachat-conso.jpg": base("1631511258193-252ab3da6b8b") + SCENE,
  "pret-tresorerie.jpg": base("1579170053380-58064b2dee67") + SCENE,

  "blog-taux.jpg": base("1611974789855-9c2a0a7236a3") + SCENE,
  "blog-taeg.jpg": base("1543286386-2e659306cd6c") + SCENE,
  "blog-budget.jpg": base("1453928582365-b6ad33cbcf64") + SCENE,

  "about-main.jpg": base("1690378820474-b468b8ee64d3") + SCENE,
  "about-small.jpg": base("1524508762098-fd966ffb6ef9") + SCENE,
};

await mkdir(OUT, { recursive: true });
let ok = 0;
const failures = [];
for (const [file, url] of Object.entries(MAP)) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 3000) throw new Error(`too small (${buf.length}b)`);
    await writeFile(join(OUT, file), buf);
    ok++;
    console.log(`OK   ${file.padEnd(26)} ${(buf.length / 1024).toFixed(0)} KB`);
  } catch (e) {
    failures.push(file);
    console.log(`FAIL ${file.padEnd(26)} ${e.message}`);
  }
}
console.log(`\n${ok}/${Object.keys(MAP).length} téléchargées.`);
if (failures.length) { console.log("Échecs : " + failures.join(", ")); process.exit(1); }
