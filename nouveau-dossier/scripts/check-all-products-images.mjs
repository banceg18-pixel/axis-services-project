import fs from "fs";
import path from "path";

const products = JSON.parse(fs.readFileSync("data/products.json", "utf8")).items;
console.log(`Checking ${products.length} products...`);

let missingCover = 0;
let missingAnyImage = 0;

for (const p of products) {
  if (!p.coverImage) {
    missingCover++;
    console.log(`Product ${p.id} (${p.slug}) has NO coverImage property!`);
  } else {
    const local = path.join("public", p.coverImage);
    if (!fs.existsSync(local)) {
      missingCover++;
      console.log(`Product ${p.id} (${p.slug}) missing coverImage file: ${p.coverImage}`);
    }
  }

  for (const img of (p.images || [])) {
    if (img.src) {
      const local = path.join("public", img.src);
      if (!fs.existsSync(local)) {
        missingAnyImage++;
        console.log(`Product ${p.id} (${p.slug}) missing image file: ${img.src}`);
      }
    }
  }
}

console.log(`\nDone. Missing cover: ${missingCover}, Missing image files: ${missingAnyImage}`);
