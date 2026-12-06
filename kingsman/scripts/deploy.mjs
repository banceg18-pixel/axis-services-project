// Deploy to Vercel (project "kingsman-candy"). The site now needs a server
// route for card payment, so the whole Next.js project is deployed (Vercel
// builds it). Set STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY in
// Vercel → Settings → Environment Variables first (see .env.example).
//
// Usage: node scripts/deploy.mjs [--prod]
import { execSync } from "node:child_process";
import fs from "node:fs";

const prod = process.argv.includes("--prod");
const run = (cmd) => execSync(cmd, { stdio: "inherit", shell: true });
if (!fs.existsSync(".vercel/project.json")) run("npx --yes vercel@63.1.2 link --yes --project kingsman-candy");
run(`npx --yes vercel@63.1.2 deploy --yes${prod ? " --prod" : ""}`);
