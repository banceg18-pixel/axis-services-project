import fs from "fs";
import path from "path";

const broken = [
  "/wp-content/uploads/optimized/2024/12/Verkopen-header-1200.webp",
  "/wp-content/uploads/optimized/2024/12/Platina-en-Palladium-verkopen-300.webp",
  "/wp-content/uploads/optimized/2024/12/Zilver-verkopen-bij-Goudwisselkantoor-300.webp",
  "/wp-content/uploads/optimized/2024/12/Goud-verkopen-300.webp",
  "/wp-content/uploads/optimized/2024/12/Wat-kun-je-verkopen-800.webp",
  "/wp-content/uploads/optimized/2024/12/Historisch-geld-verkopen-300.webp",
  "/wp-content/uploads/optimized/2024/12/Hoe-werkt-het-verkopen-800.webp",
  "/wp-content/uploads/optimized/2024/10/Goudadviseur.jpegGoudadviseur-800.webp",
  "/wp-content/uploads/2020/10/Gouden-munten-kopen-Gouden-Vreneli-Helvetica-20-Francs-Zwitserland.png",
  "/wp-content/uploads/2020/11/Gouden-baren-kopen-Umicore-100-gram-goudbaar-klein.png",
  "/wp-content/uploads/optimized/2024/12/Gouden-ring-300.webp",
  "/wp-content/uploads/optimized/2025/07/Platinum-2-2000x1000-1-400.webp"
];

console.log("Checking local public/ folder for broken images...");

for (const p of broken) {
  const local = path.join(process.cwd(), "public", p);
  const exists = fs.existsSync(local);
  console.log(`${exists ? "EXISTS LOCALLY" : "MISSING LOCALLY"}: ${p}`);
}

// Let's search inside public/ for similar filenames
console.log("\nSearching for similar files in public/...");
function findFiles(dir, match) {
  const res = [];
  if (!fs.existsSync(dir)) return res;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, f.name);
    if (f.isDirectory()) {
      res.push(...findFiles(full, match));
    } else if (f.name.toLowerCase().includes(match.toLowerCase())) {
      res.push(full.replace(process.cwd() + "\\public", "").replace(/\\/g, "/"));
    }
  }
  return res;
}

for (const p of broken) {
  const base = path.basename(p, path.extname(p)).split("-")[0];
  const found = findFiles(path.join(process.cwd(), "public"), base);
  console.log(`Query "${base}": found ${found.length} matches:`, found.slice(0, 3));
}
