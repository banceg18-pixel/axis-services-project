import sys, pickle
sys.path.insert(0, '.')
from playwright.sync_api import sync_playwright
from app.modules.visual_comparator.comparator import compare

slug = sys.argv[1]; url = sys.argv[2]
data = pickle.load(open(rf"C:\Users\Chris\Desktop\Replicator\projects\_bench\{slug}\golden.pkl", "rb"))
page = data["pages"][0]
originals = page.screenshots  # {vp: png bytes} captured JS-on (reference)

APPEAR_FIX = ("[data-framer-appear-id]{opacity:1 !important; transform:none !important;}"
              "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important}")

def shot(pg, w, h):
    H = pg.evaluate("()=>Math.max(document.documentElement.scrollHeight, document.body?document.body.scrollHeight:0)")
    return pg.screenshot(full_page=True, type="png", clip={"x":0,"y":0,"width":w,"height":min(H,30000)})

with sync_playwright() as p:
    b = p.chromium.launch()
    for vp, (w, h) in {"desktop": (1440, 900), "mobile": (390, 844)}.items():
        if vp not in originals: continue
        ctx = b.new_context(viewport={"width": w, "height": h}, java_script_enabled=False, reduced_motion="reduce")
        pg = ctx.new_page()
        pg.goto(url, wait_until="domcontentloaded", timeout=45000)
        pg.add_style_tag(content=APPEAR_FIX)
        pg.wait_for_timeout(1200)
        pg.evaluate("async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,40));}window.scrollTo(0,0);}")
        pg.wait_for_timeout(600)
        pg.add_style_tag(content=APPEAR_FIX)
        png = shot(pg, w, h)
        res = compare(originals[vp], png)
        print(f"{slug:<10} {vp:<8} SSR-copy vs golden-original: SSIM={res['ssim']:.3f}  diff={res['diff_ratio']:.3f}")
        ctx.close()
    b.close()
