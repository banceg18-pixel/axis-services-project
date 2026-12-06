import * as cheerio from "cheerio";

const PAGES = [
  "/",
  "/boutique/",
  "/catalogue/",
  "/actualites/",
  "/vendre/",
  "/acheter/",
  "/a-propos-de-nous/",
  "/contact/",
  "/planifiez-votre-rendez-vous/",
  "/estimation-gratuite/",
  "/faq/",
];

async function main() {
  const allImages = new Map();

  await Promise.all(PAGES.map(async (page) => {
    try {
      const res = await fetch(`https://maisonjoubert.shop${page}`, { signal: AbortSignal.timeout(10000) });
      const html = await res.text();
      const $ = cheerio.load(html);

      $("img").each((_, el) => {
        const src = $(el).attr("src");
        if (src) {
          if (!allImages.has(src)) allImages.set(src, []);
          allImages.get(src).push(page);
        }
      });

      $("source").each((_, el) => {
        const srcset = $(el).attr("srcset");
        if (srcset) {
          for (const s of srcset.split(",")) {
            const url = s.trim().split(/\s+/)[0];
            if (url) {
              if (!allImages.has(url)) allImages.set(url, []);
              allImages.get(url).push(page);
            }
          }
        }
      });
    } catch (e) {
      console.error(`Error loading page ${page}:`, e.message);
    }
  }));

  console.log(`Found ${allImages.size} unique image URLs across pages.`);

  const list = [...allImages.entries()];
  const broken = [];
  const ok = [];

  // Check 15 in parallel
  const concurrency = 15;
  for (let i = 0; i < list.length; i += concurrency) {
    const chunk = list.slice(i, i + concurrency);
    await Promise.all(chunk.map(async ([img, pages]) => {
      const fullUrl = img.startsWith("http") ? img : `https://maisonjoubert.shop${img.startsWith("/") ? "" : "/"}${img}`;
      try {
        const r = await fetch(fullUrl, { method: "HEAD", signal: AbortSignal.timeout(8000) });
        if (r.status >= 400) {
          broken.push({ img, fullUrl, status: r.status, pages });
        } else {
          ok.push(img);
        }
      } catch (err) {
        broken.push({ img, fullUrl, status: "ERR: " + err.message, pages });
      }
    }));
  }

  console.log(`\nOK images: ${ok.length}`);
  console.log(`BROKEN images: ${broken.length}`);
  for (const b of broken) {
    console.log(`BROKEN (${b.status}): ${b.img} on [${b.pages.join(", ")}]`);
  }
}

main().catch(console.error);
