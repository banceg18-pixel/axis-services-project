import fs from "fs";

const p = JSON.parse(fs.readFileSync("content/pages/vendre.json", "utf8"));
const srcMatches = [...p.bodyHtml.matchAll(/src=["']([^"']+)["']/g)].map(x => x[1]);
const srcsetMatches = [...p.bodyHtml.matchAll(/srcset=["']([^"']+)["']/g)].flatMap(x => x[1].split(",").map(s => s.trim().split(" ")[0]));

const all = [...new Set([...srcMatches, ...srcsetMatches])];
console.log(`Total images referenced in vendre.json: ${all.length}`);

for (const img of all) {
  if (img.startsWith("/")) {
    const local = "public" + img;
    const exists = fs.existsSync(local);
    console.log(`${exists ? "EXISTS" : "MISSING"}: ${img}`);
  } else {
    console.log(`EXTERNAL/SPECIAL: ${img}`);
  }
}
