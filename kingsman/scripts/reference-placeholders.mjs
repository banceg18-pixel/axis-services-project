// Neutral vector placeholders for the /reference reproduction.
// They mimic the *role and proportions* of the reference visuals (dark duotone
// hero photo, product vial, photo cards, 3D objects) without copying any asset.
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("public/reference");
fs.mkdirSync(OUT, { recursive: true });

const files = {
  "hero.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
  <defs>
    <radialGradient id="a" cx="58%" cy="45%" r="45%"><stop offset="0" stop-color="#1d5a7a"/><stop offset="1" stop-color="#0a3144" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="72%" cy="55%" r="22%"><stop offset="0" stop-color="#b8343a" stop-opacity=".75"/><stop offset="1" stop-color="#b8343a" stop-opacity="0"/></radialGradient>
    <filter id="f"><feGaussianBlur stdDeviation="30"/></filter>
  </defs>
  <rect width="1440" height="900" fill="#0a3144"/>
  <rect width="1440" height="900" fill="url(#a)"/>
  <g filter="url(#f)" opacity=".9"><ellipse cx="760" cy="520" rx="260" ry="380" fill="#123f58"/><ellipse cx="960" cy="560" rx="120" ry="300" fill="url(#b)"/></g>
</svg>`,
  "vial.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 370">
  <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#cfd3da"/><stop offset=".45" stop-color="#f4f5f7"/><stop offset="1" stop-color="#aeb3bc"/></linearGradient></defs>
  <rect x="68" y="0" width="44" height="46" rx="8" fill="#e8eaee" stroke="#c4c8cf"/>
  <path d="M74 46h32v40l26 40v226a18 18 0 0 1-18 18H66a18 18 0 0 1-18-18V126l26-40z" fill="url(#g)" stroke="#b9bdc5"/>
  <rect x="62" y="170" width="56" height="170" rx="6" fill="#111"/>
  <rect x="74" y="200" width="32" height="6" fill="#fff" opacity=".8"/><rect x="74" y="214" width="20" height="4" fill="#fff" opacity=".5"/>
</svg>`,
  "card-1.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 503 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b2416"/><stop offset=".55" stop-color="#9a5a2a"/><stop offset="1" stop-color="#f0b46a"/></linearGradient></defs><rect width="503" height="640" fill="url(#g)"/><circle cx="380" cy="160" r="90" fill="#ffd8a0" opacity=".35"/><rect y="400" width="503" height="240" fill="#000" opacity=".35"/></svg>`,
  "card-2.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 503 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d4d73"/><stop offset="1" stop-color="#08273b"/></linearGradient></defs><rect width="503" height="640" fill="url(#g)"/><circle cx="120" cy="140" r="70" fill="#7fc3e8" opacity=".3"/><rect y="400" width="503" height="240" fill="#000" opacity=".3"/></svg>`,
  "card-3.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 503 640" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2140"/><stop offset=".6" stop-color="#4c3b6e"/><stop offset="1" stop-color="#e29a4d"/></linearGradient></defs><rect width="503" height="640" fill="url(#g)"/><g fill="#ffd27a" opacity=".5"><rect x="60" y="300" width="14" height="22"/><rect x="100" y="270" width="14" height="22"/><rect x="150" y="320" width="14" height="22"/><rect x="330" y="290" width="14" height="22"/></g><rect y="420" width="503" height="220" fill="#000" opacity=".35"/></svg>`,
  "object-1.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><radialGradient id="g" cx="40%" cy="35%"><stop offset="0" stop-color="#ffd38a"/><stop offset=".45" stop-color="#5a6cf0"/><stop offset="1" stop-color="#1a2580"/></radialGradient></defs><circle cx="150" cy="150" r="128" fill="url(#g)"/></svg>`,
  "object-2.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><radialGradient id="g" cx="45%" cy="40%"><stop offset="0" stop-color="#e3a46a"/><stop offset="1" stop-color="#7a4520"/></radialGradient></defs><ellipse cx="150" cy="160" rx="135" ry="110" fill="url(#g)"/><ellipse cx="120" cy="130" rx="60" ry="38" fill="#4a2a14" opacity=".7"/></svg>`,
  "object-3.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#9aa2ad"/><stop offset=".5" stop-color="#f1f3f6"/><stop offset="1" stop-color="#8d95a1"/></linearGradient></defs><circle cx="150" cy="165" r="118" fill="url(#g)"/><circle cx="150" cy="165" r="92" fill="#dff1fb"/><path d="M150 165 L198 110" stroke="#d22" stroke-width="5"/><rect x="132" y="20" width="36" height="34" rx="6" fill="url(#g)"/></svg>`,
  "fullbleed.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="60%" cy="40%" r="70%"><stop offset="0" stop-color="#b8735a"/><stop offset=".6" stop-color="#4a2420"/><stop offset="1" stop-color="#1c1214"/></radialGradient></defs><rect width="1440" height="900" fill="url(#g)"/></svg>`,
  "molecule.svg": `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200" fill="none" stroke="#9aa3b8" stroke-width="3"><path d="M60 100l40-23 40 23v46l-40 23-40-23zM140 100l40-23 40 23M220 100v46l40 23 40-23V100l-40-23"/><g fill="#7a8296" stroke="none"><circle cx="60" cy="100" r="9"/><circle cx="100" cy="77" r="9"/><circle cx="140" cy="100" r="9"/><circle cx="180" cy="77" r="9"/><circle cx="220" cy="100" r="9"/><circle cx="260" cy="77" r="9"/><circle cx="300" cy="100" r="9"/><circle cx="300" cy="146" r="9"/><circle cx="260" cy="169" r="9"/><circle cx="220" cy="146" r="9"/><circle cx="100" cy="169" r="9"/><circle cx="60" cy="146" r="9"/><circle cx="140" cy="146" r="9"/></g></svg>`,
};

for (const [name, svg] of Object.entries(files)) fs.writeFileSync(path.join(OUT, name), svg);
console.log(`reference placeholders: ${Object.keys(files).length} files`);
