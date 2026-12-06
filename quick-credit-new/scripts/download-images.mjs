// Downloads royalty-free QuickConfort images from Unsplash into
// public/assets/images. Run with: node scripts/download-images.mjs
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, "..", "public", "assets", "images");

const base = (id) => `https://images.unsplash.com/photo-${id}`;
const SCENE = "?auto=format&fit=crop&w=1600&q=80";
const WIDE = "?auto=format&fit=crop&w=1920&q=80";
const PORTRAIT = "?auto=format&fit=crop&crop=faces&w=800&h=1000&q=80";

// file -> full URL
const MAP = {
  // Portraits (conseillers / témoignages)
  "person-camille.jpg": base("1573496359142-b8d87734a5a2") + PORTRAIT,
  "person-sarah.jpg": base("1494790108377-be9c29b29330") + PORTRAIT,
  "person-aicha.jpg": base("1573497019940-1c28c88b4f3e") + PORTRAIT,
  "person-thomas.jpg": base("1560250097-0b93528c311a") + PORTRAIT,
  "person-julien.jpg": base("1500648767791-00dcc994a43e") + PORTRAIT,
  "person-lucas.jpg": base("1519085360753-af0119f7cbe7") + PORTRAIT,
  // Hero + À propos
  "hero-home.jpg": base("1580587771525-78b9dba3b914") + WIDE,
  "about-large.jpg": base("1758519288905-38b7b00c1023") + SCENE,
  "about-1.jpg": base("1583847268964-b28dc8f51f92") + SCENE,
  "about-2.jpg": base("1758518730384-be3d205838e8") + SCENE,
  "about-3.jpg": base("1545324418-cc1a3fa10c00") + SCENE,
  // Solutions
  "sol-pret-immobilier.jpg": base("1613490493576-7fde63acd811") + SCENE,
  "sol-primo-accedant.jpg": base("1560170412-0f7df0eb0fb1") + SCENE,
  "sol-investissement-locatif.jpg": base("1515263487990-61b07816b324") + SCENE,
  "sol-rachat-credits.jpg": base("1554224155-6726b3ff858f") + SCENE,
  "sol-renegociation.jpg": base("1686771416282-3888ddaf249b") + SCENE,
  "sol-pret-relais.jpg": base("1600725935160-f67ee4f6084a") + SCENE,
  "sol-pret-travaux.jpg": base("1517581177682-a085bb7ffb15") + SCENE,
  "sol-assurance-emprunteur.jpg": base("1628133287836-40bd5453bed1") + SCENE,
  // Actualités
  "news-taux.jpg": base("1642043175009-5997b3a078d8") + SCENE,
  "news-endettement.jpg": base("1648201637025-1c77b9be3013") + SCENE,
  "news-agence.jpg": base("1583009640887-eafd1a994d30") + SCENE,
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
    console.log(`OK   ${file.padEnd(32)} ${(buf.length / 1024).toFixed(0)} KB`);
  } catch (e) {
    failures.push(file);
    console.log(`FAIL ${file.padEnd(32)} ${e.message}`);
  }
}
console.log(`\n${ok}/${Object.keys(MAP).length} downloaded.`);
if (failures.length) {
  console.log("Failures: " + failures.join(", "));
  process.exit(1);
}
