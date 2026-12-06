import { readFileSync, writeFileSync } from "node:fs";

const html = readFileSync("crawl-data/extract-locations.html", "utf-8");
const marker = "locationFinder_1sgiSs = LocationFinder(";
const start = html.indexOf(marker) + marker.length;

let depth = 0;
let i = start;
let inStr = false;
let strChar = "";
let esc = false;

for (; i < html.length; i++) {
  const c = html[i];
  if (inStr) {
    if (esc) {
      esc = false;
    } else if (c === "\\") {
      esc = true;
    } else if (c === strChar) {
      inStr = false;
    }
    continue;
  }
  if (c === '"' || c === "'") {
    inStr = true;
    strChar = c;
    continue;
  }
  if (c === "[" || c === "{" || c === "(") depth++;
  if (c === "]" || c === "}" || c === ")") {
    depth--;
    if (depth === 0 && c === "]") {
      i++;
      break;
    }
  }
}

const arrText = html.slice(start, i);
writeFileSync("crawl-data/locations-raw.json", arrText, "utf-8");
const data = JSON.parse(arrText);
console.log("count:", data.length);
console.log(JSON.stringify(data[0], null, 2));
console.log("keys:", Object.keys(data[0]));
