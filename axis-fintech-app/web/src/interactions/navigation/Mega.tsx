"use client";
// Navigation "Mega" (Product Panel + Resources Panel), absent from the SSR markup: rendered with the exact tags, classes,
// attributes and styles of the bundle (toplevel-deps.pretty.mjs l.10638-12093) so framer.css applies unchanged.
import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";
import { ICONS } from "./icons";
import { relHref, view, type Variant } from "./logic";

type Css = CSSProperties & Record<`--${string}`, string | number>;
const T = (id: string) => `var(--token-${id})`;
const WHITE = "508d8289-25ef-4942-8ace-93b0f73882a7";
const INK = "50b965f8-3dd0-4b5b-954b-00ae647dc9a4";
const ON_TILE = "ad88ec39-610d-4049-b505-52d900326a21";
/** Nav MotionConfig (El) — used when a whileHover ends. */
export const NAV_SPRING = { type: "spring", bounce: 0, delay: 0, duration: 0.5 } as const;
const HOVER_TWEEN = { delay: 0, duration: 0.2, ease: [0.44, 0, 0.56, 1], type: "tween" } as const; // jl
const HOVER_ITEM = { backgroundColor: T("dc5d3ffd-db03-41bd-8265-f8668ab12f72"), transition: HOVER_TWEEN }; // Ml
const HOVER_FOOTER = { backgroundColor: T("3e5e4f46-604f-47d9-b943-35de2c6526b5"), transition: HOVER_TWEEN }; // $
const r = (n: number | string) => ({ borderBottomLeftRadius: n, borderBottomRightRadius: n, borderTopLeftRadius: n, borderTopRightRadius: n });
const BORDER: Css = {
  "--border-bottom-width": "1px", "--border-color": T("bdcd5add-4d55-4d64-bedd-a5b4a92cf17a"), "--border-left-width": "1px",
  "--border-right-width": "1px", "--border-style": "solid", "--border-top-width": "1px",
};
const TILE_SHADOW = "inset 0px 1px 0px 0px rgba(255, 255, 255, 0.4), inset 0px -3px 8px 0px rgba(0, 0, 0, 0.12), 0px 10px 20px -10px rgba(20, 20, 20, 0.32)";
const PRESET = { label: ["framer-styles-preset-13n3aq8", "r45Af8IlF"], title: ["framer-styles-preset-qnpapo", "dlS9c8z85"], small: ["framer-styles-preset-iep5lb", "wens8DLlJ"] } as const;

/** Framer RichText (`j`): RichTextContainer div + p.framer-text. */
function Text({ cls, name = "Text", preset, wrap, p, children }: {
  cls: string; name?: string; preset: keyof typeof PRESET; wrap?: Css; p?: Css; children: ReactNode;
}) {
  const [pc, ps] = PRESET[preset];
  return (
    <div className={cls} data-framer-name={name} data-framer-component-type="RichTextContainer" style={{ ...wrap, transform: "none" }}>
      <p className={`framer-text ${pc}`} data-styles-preset={ps} dir="auto" style={p}>{children}</p>
    </div>
  );
}

function Icon({ k, cls, color }: { k: keyof typeof ICONS; cls: string; color: string }) {
  const ic = ICONS[k];
  return (
    <svg className={`${ic.cls} ${cls}`} data-framer-name="Icon" role="presentation" viewBox="0 0 24 24"
      style={{ "--1m6trwb": 0, "--21h8s6": T(color), "--pgex8v": 2 } as Css}>
      <use href={`#${ic.id}`} />
    </svg>
  );
}

type Item = { a: string; name: string; path: string; tile: string; bg: string; icon: keyof typeof ICONS; ic: string; color: string; meta: string; title: string; desc: string; text: string; start?: boolean };
const PRODUCTS: Item[] = [
  { a: "framer-1a0jau3", name: "Payments", path: "/products/payments", tile: "framer-sens1f", bg: "9491309a-b268-4469-8d57-6daa35264023", icon: "Qa", ic: "framer-d51da6", color: ON_TILE, meta: "framer-1v3aoy9", title: "framer-hh4msm", desc: "framer-1sjmfkx", text: "Invoices, links and 128 methods", start: true },
  { a: "framer-3xyfs0", name: "Cards", path: "/products/cards", tile: "framer-ua3k58", bg: "f2f8e273-19b0-4022-9fee-aa2a143a1702", icon: "Oa", ic: "framer-izdd7j", color: INK, meta: "framer-8nb5yi", title: "framer-1tzehm1", desc: "framer-j6lxn0", text: "Smart cards with limits built in" },
  { a: "framer-7yyor6", name: "Accounts", path: "/products/accounts", tile: "framer-oed9gb", bg: "466e4a58-6ec1-449a-bca9-bc6fd3683eeb", icon: "ba", ic: "framer-1hozohv", color: ON_TILE, meta: "framer-1r173uj", title: "framer-ctny41", desc: "framer-o371yy", text: "Local accounts in 40 currencies" },
  { a: "framer-1dr4j6i", name: "Payouts", path: "/products/payouts", tile: "framer-s58r2r", bg: "8a9a24be-cd43-4522-b4a2-6d2f0181d3a4", icon: "Wa", ic: "framer-gbisre", color: ON_TILE, meta: "framer-v92ecl", title: "framer-1w7yh40", desc: "framer-151ngs8", text: "Pay anyone in 190 countries" },
  { a: "framer-1ppyqnw", name: "Treasury", path: "/products/treasury", tile: "framer-nn3msh", bg: "ac298f79-332f-4a85-b019-f71987006725", icon: "zo", ic: "framer-16z7i63", color: ON_TILE, meta: "framer-1qtcrhx", title: "framer-1tqfnk3", desc: "framer-1gdtwca", text: "Earn up to 4.2% on idle cash" },
  { a: "framer-3uo13a", name: "Saro AI", path: "/products/ai", tile: "framer-1gl54s", bg: "8de3ee36-bd3f-47c5-b0ea-ac74ca100a83", icon: "fa", ic: "framer-nz5s29", color: ON_TILE, meta: "framer-1l6w8we", title: "framer-10mljcs", desc: "framer-1y8m4ud", text: "Your finance analyst, on call" },
];
const RESOURCES: Item[] = [
  { a: "framer-11p4gbz", name: "Blog", path: "/blog", tile: "framer-1blvptv", bg: "ac298f79-332f-4a85-b019-f71987006725", icon: "Co", ic: "framer-ocfvol", color: ON_TILE, meta: "framer-1gmwh9f", title: "framer-ovspus", desc: "framer-nen9dt", text: "Guides, product news and stories" },
  { a: "framer-1ha2k70", name: "Contact sales", path: "/contact", tile: "framer-1wvak5g", bg: "8a9a24be-cd43-4522-b4a2-6d2f0181d3a4", icon: "ho", ic: "framer-intwl7", color: ON_TILE, meta: "framer-h1nvwo", title: "framer-i3p7g4", desc: "framer-1odzhnz", text: "Book a demo or ask a question" },
  { a: "framer-1m0uecg", name: "Pricing", path: "/pricing", tile: "framer-1avp3kk", bg: "8de3ee36-bd3f-47c5-b0ea-ac74ca100a83", icon: "oo", ic: "framer-8r7czt", color: ON_TILE, meta: "framer-jrb6cz", title: "framer-1sjacj8", desc: "framer-u9pf7c", text: "Plans that start free" },
];
/**
 * "Latest post" = CMS blog query limit 1 orderBy s3drN9VxA desc (l.9936), the same query as the /blog featured card:
 * values read from src/generated/pages/blog.json (featured item, datetime 2026-10-14).
 */
const LATEST = {
  slug: "how-to-close-the-month-in-two-days", title: "How to close the month in two days", category: "Guides",
  cover: T("e74bb192-828a-4c9f-acc8-19214660ae49"), categoryColor: T(ON_TILE),
  image: { src: "/assets/images/xWFOOKK1lbLehcxHTuR8WG9ScIo.jpg", width: 1200, height: 800 },
};

function Link({ route, path, cls, name, style, hover, children }: {
  route: string; path: string; cls: string; name: string; style?: Css; hover?: typeof HOVER_ITEM; children: ReactNode;
}) {
  const current = route === path ? { "data-framer-page-link-current": "true" } : {};
  return (
    <motion.a className={`${cls} framer-15wpiuy`} data-framer-name={name} href={relHref(route, path)} {...current}
      style={style} whileHover={hover} transition={NAV_SPRING}>
      {children}
    </motion.a>
  );
}

function MenuItem({ route, it, radius }: { route: string; it: Item; radius: number }) {
  const rr = `calc(${radius}px*var(--one-if-corner-shape-supported,var(--corner-shape-fallback,1)))`;
  return (
    <Link route={route} path={it.path} cls={it.a} name={it.name} style={{ backgroundColor: `var(--token-${WHITE}, rgb(255, 255, 255))`, ...r(16) }} hover={HOVER_ITEM}>
      <div className={it.tile} data-framer-name="Icon Tile"
        style={{ "--corner-shape-fallback": 0.566, backgroundColor: T(it.bg), ...r(rr), boxShadow: TILE_SHADOW, cornerShape: "superellipse(2)" } as Css}>
        <Icon k={it.icon} cls={it.ic} color={it.color} />
      </div>
      <div className={it.meta} data-framer-name="Meta">
        <Text cls={it.title} preset="title" wrap={{ "--extracted-r6o4lv": T(INK) }} p={{ "--framer-text-color": `var(--extracted-r6o4lv, ${T(INK)})` }}>{it.name}</Text>
        <Text cls={it.desc} preset="small" p={it.start ? { "--framer-text-alignment": "start" } : undefined}>{it.text}</Text>
      </div>
    </Link>
  );
}

function ProductPanel({ route }: { route: string }) {
  return (
    <div className="framer-1107uxc" data-border="true" data-framer-name="Product Panel" style={{ ...BORDER, backgroundColor: T(WHITE), ...r(26) }}>
      <div className="framer-al80w4" data-framer-name="Menu Head">
        <Text cls="framer-xwvs1u" preset="label">PRODUCTS</Text>
      </div>
      <div className="framer-14tnatn" data-framer-name="Menu Grid">
        {PRODUCTS.map((it) => <MenuItem key={it.a} route={route} it={it} radius={14} />)}
      </div>
      <Link route={route} path="/products/ai" cls="framer-1lmqczf" name="Menu Footer" style={{ backgroundColor: T("dc5d3ffd-db03-41bd-8265-f8668ab12f72"), ...r(16) }} hover={HOVER_FOOTER}>
        <div className="framer-6ifccm" data-framer-name="Pill" style={{ backgroundColor: T("e74bb192-828a-4c9f-acc8-19214660ae49"), ...r(100) }}>
          <Text cls="framer-x8uyg2" preset="small" wrap={{ "--extracted-r6o4lv": T("fe071916-0f2a-4756-9664-46195872684d") }}
            p={{ "--framer-text-color": `var(--extracted-r6o4lv, ${T("fe071916-0f2a-4756-9664-46195872684d")})` }}>New</Text>
        </div>
        <Text cls="framer-encj6g" preset="title" wrap={{ "--extracted-r6o4lv": T(INK) }}
          p={{ "--framer-text-alignment": "start", "--framer-text-color": `var(--extracted-r6o4lv, ${T(INK)})` }}>
          Saro AI now answers questions right inside your team chat.
        </Text>
        <Icon k="B" cls="framer-1wc1cw4" color="c7ef41f1-c7e2-4a37-bfcb-9740cdd2a18c" />
      </Link>
    </div>
  );
}

function ResourcesPanel({ route }: { route: string }) {
  const cat = "--variable-reference-q4_Cgs1cn-APWTFIsCl";
  const blue = "e74bb192-828a-4c9f-acc8-19214660ae49";
  return (
    <div className="framer-16n9xis" data-border="true" data-framer-name="Resources Panel" style={{ ...BORDER, backgroundColor: T(WHITE), ...r(26) }}>
      <div className="framer-djrana" data-framer-name="Links">
        <div className="framer-1mm9ovt" data-framer-name="Label Wrap">
          <Text cls="framer-1xp44pb" name="Label" preset="label">RESOURCES</Text>
        </div>
        {RESOURCES.map((it) => <MenuItem key={it.a} route={route} it={it} radius={13} />)}
      </div>
      <div className="framer-1k1vj1x" data-framer-name="Latest" style={{ backgroundColor: T("dc5d3ffd-db03-41bd-8265-f8668ab12f72"), ...r(16) }}>
        <Text cls="framer-gjhvu6" name="Label" preset="label">LATEST POST</Text>
        <div className="framer-93dr2q" data-framer-name="Latest List">
          <Link route={route} path={`/blog/${LATEST.slug}`} cls="framer-i2a18d" name="Item">
            <div className="framer-qcw4ox" data-framer-name="Cover" style={{ backgroundColor: LATEST.cover, ...r(8) }}>
              <div className="framer-3v4ijg" data-framer-name="Photo" style={{ filter: "contrast(1.1) grayscale(1)", opacity: 0.6, WebkitFilter: "contrast(1.1) grayscale(1)" }}>
                <div style={{ position: "absolute", borderRadius: "inherit", cornerShape: "inherit", top: 0, right: 0, bottom: 0, left: 0 } as Css} data-framer-background-image-wrapper="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async" width={LATEST.image.width} height={LATEST.image.height} sizes="240px" src={LATEST.image.src} alt=""
                    style={{ display: "block", width: "100%", height: "100%", borderRadius: "inherit", cornerShape: "inherit", objectPosition: "center", objectFit: "cover" } as Css} />
                </div>
              </div>
              <Text cls="framer-12qod35" name="Category" preset="label" wrap={{ "--extracted-r6o4lv": `var(${cat})`, [cat]: LATEST.categoryColor }}
                p={{ "--framer-text-color": `var(--extracted-r6o4lv, var(${cat}))` }}>{LATEST.category}</Text>
            </div>
            <Text cls="framer-8lpatv" name="Title" preset="title" wrap={{ "--extracted-r6o4lv": T(INK) }} p={{ "--framer-text-color": `var(--extracted-r6o4lv, ${T(INK)})` }}>{LATEST.title}</Text>
            <div className="framer-hmixhn" data-framer-name="Read">
              <Text cls="framer-k3z4xl" preset="small" wrap={{ "--extracted-r6o4lv": T(blue) }} p={{ "--framer-text-color": `var(--extracted-r6o4lv, ${T(blue)})` }}>Read the post</Text>
              <Icon k="B" cls="framer-16corq1" color={blue} />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Mega({ route, variant }: { route: string; variant: Variant }) {
  const v = view(variant);
  return (
    <div className="framer-fe5vg8" data-framer-name="Mega">
      {v.productPanel && <ProductPanel route={route} />}
      {v.resourcesPanel && <ResourcesPanel route={route} />}
    </div>
  );
}
