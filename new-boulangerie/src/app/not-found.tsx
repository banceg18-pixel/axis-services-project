import type { Metadata } from "next";
import ButtonMain from "@/components/ButtonMain";
import { notFound } from "@/data/site.config";

export const metadata: Metadata = { title: `${notFound.title} — La Boulangerie de Paris` };

export default function NotFound() {
  return (
    <main data-page="404" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: "140px 20px 100px", textAlign: "center" }}>
      <h1 className="t-h1">{notFound.title}</h1>
      <p className="t-lead">{notFound.text}</p>
      <ButtonMain label={notFound.cta.label} href={notFound.cta.href} tone="pink" />
    </main>
  );
}
