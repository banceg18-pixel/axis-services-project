import { readFileSync, existsSync } from "node:fs";
import { BRAND_NAME } from "@/content/brand";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import LegacyBlock, { type Block } from "@/components/LegacyBlock";
import LegacyWidgets from "@/components/LegacyWidgets";
import ServicesBand from "@/components/ServicesBand";
import { getLocations } from "@/server/locations";

export const dynamicParams = true;

export async function generateStaticParams() {
  const locations = getLocations();
  return locations.map((loc) => ({ slug: loc.slug.replace(/^bureaux\//, "") }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locations = getLocations();
  const loc = locations.find((l) => l.slug === `bureaux/${slug}`);
  if (!loc) return {};
  return {
    title: `${BRAND_NAME} ${loc.title} | ${loc.address}, ${loc.city}`,
  };
}

function readBlocks(slug: string): Block[] | null {
  const filePath = path.join(process.cwd(), "crawl-data", "blocks", `bureaux__${slug}.json`);
  if (!existsSync(filePath)) return null;
  return JSON.parse(readFileSync(filePath, "utf-8"));
}

export default async function BureauDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locations = getLocations();
  const loc = locations.find((l) => l.slug === `bureaux/${slug}`);
  if (!loc) notFound();

  const blocks = readBlocks(slug);
  if (blocks && blocks.length > 0) {
    const [hero, , content, nearby] = blocks;
    return (
      <>
        {hero && <LegacyBlock block={hero} />}

        <ServicesBand
          heading={
            <h3 style={{ color: "#fff", marginBottom: 40, textAlign: "center" }}>
              Vous pouvez vous rendre dans <strong>cette succursale</strong> pour&nbsp;:
            </h3>
          }
        />

        {content && <LegacyBlock block={content} />}
        {nearby && <LegacyBlock block={nearby} />}

        <LegacyWidgets />
      </>
    );
  }

  // Fallback layout for custom/admin-added locations with responsive map preview
  const mapQuery = loc.lat && loc.lon ? `${loc.lat},${loc.lon}` : encodeURIComponent(`${loc.address}, ${loc.city}`);

  return (
    <div className="bureau-detail-page" style={{ background: "#f9fafb", minHeight: "60vh" }}>
      <div className="container" style={{ padding: "40px 20px" }}>
        <nav style={{ marginBottom: 20, fontSize: "0.9rem", color: "#666" }}>
          <Link href="/" style={{ color: "inherit" }}>Accueil</Link> &gt;{" "}
          <Link href="/bureaux/" style={{ color: "inherit" }}>Nos bureaux</Link> &gt;{" "}
          <span>{loc.title}</span>
        </nav>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 30, alignItems: "start" }}>
          <div>
            <span style={{ display: "inline-block", background: "#fef3c7", color: "#92400e", padding: "4px 10px", borderRadius: 4, fontSize: "0.85rem", fontWeight: 600, marginBottom: 12 }}>
              Bureau agréé Maison Joubert
            </span>
            <h1 style={{ fontSize: "2rem", marginBottom: 16, color: "#111827" }}>{loc.title}</h1>
            <p style={{ fontSize: "1.1rem", color: "#4b5563", marginBottom: 20 }}>
              📍 <strong>{loc.address}</strong> {loc.address2 && <span>({loc.address2})</span>}<br />
              {loc.zipcode} {loc.city}, {loc.province || "France"}
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 28 }}>
              {loc.phone && (
                <a href={`tel:${loc.phoneParsed || loc.phone}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#1e3a8a", color: "#fff", padding: "10px 18px", borderRadius: 6, textDecoration: "none", fontWeight: 500 }}>
                  📞 {loc.phone}
                </a>
              )}
              <a href={`/planifiez-votre-rendez-vous/?select_location=${loc.cdnId || loc.id}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#d97706", color: "#fff", padding: "10px 18px", borderRadius: 6, textDecoration: "none", fontWeight: 600 }}>
                📅 Prendre un rendez-vous
              </a>
              <a href={`https://www.google.com/maps/dir//${encodeURIComponent(`${loc.address} ${loc.city}`)}`} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#1f2937", border: "1px solid #d1d5db", padding: "10px 18px", borderRadius: 6, textDecoration: "none" }}>
                🗺️ Voir l&apos;itinéraire
              </a>
            </div>

            {loc.weeklyHours && loc.weeklyHours.length > 0 && (
              <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, padding: 20, boxShadow: "0 1px 3px rgba(0,0,0,0.05)" }}>
                <h3 style={{ fontSize: "1.1rem", marginBottom: 12, borderBottom: "1px solid #f3f4f6", paddingBottom: 8 }}>
                  Horaires d&apos;ouverture
                </h3>
                <table style={{ width: "100%", fontSize: "0.95rem" }}>
                  <tbody>
                    {loc.weeklyHours.map((wh, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid #f9fafb" }}>
                        <td style={{ padding: "6px 0", fontWeight: 500, color: "#374151" }}>{wh.day}</td>
                        <td style={{ padding: "6px 0", textAlign: "right", color: wh.hours === "Fermé" ? "#9ca3af" : "#059669", fontWeight: wh.hours === "Fermé" ? "normal" : 500 }}>
                          {wh.hours}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 6px -1px rgba(0,0,0,0.05)" }}>
            <div style={{ padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", fontWeight: 600 }}>
              Aperçu cartographique
            </div>
            <iframe
              title={`Carte ${loc.title}`}
              width="100%"
              height="380"
              style={{ border: 0, display: "block" }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${mapQuery}&hl=fr&z=15&output=embed`}
            />
          </div>
        </div>
      </div>

      <ServicesBand
        heading={
          <h3 style={{ color: "#fff", marginBottom: 40, textAlign: "center" }}>
            Vous pouvez vous rendre dans <strong>cette succursale</strong> pour&nbsp;:
          </h3>
        }
      />
      <LegacyWidgets />
    </div>
  );
}
