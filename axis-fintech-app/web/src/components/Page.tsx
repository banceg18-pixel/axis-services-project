import fs from "node:fs";
import path from "node:path";
import { loadPage, slugFor } from "@/lib/pages";
import { renderNodes } from "./FramerTree";
import Effects, { type PageEffects } from "./Effects";
import Interactions from "@/interactions";

const EFFECTS = path.join(process.cwd(), "reference/framer/effects");

/** Renders one original page from its extracted tree, plus the client-side effect runtime. */
export default function Page({ route }: { route: string }) {
  const { body, appear, breakpoints, svgTemplates } = loadPage(route);
  const f = path.join(EFFECTS, slugFor(route) + ".json");
  const effects: PageEffects = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  return (
    <>
      {renderNodes(body)}
      {svgTemplates && renderNodes([svgTemplates])}
      <Effects appear={appear as never} breakpoints={breakpoints} effects={effects} />
      <Interactions route={route} />
    </>
  );
}
