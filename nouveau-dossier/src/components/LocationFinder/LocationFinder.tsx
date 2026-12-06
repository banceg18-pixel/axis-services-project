"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import initialLocations from "@/content/locations.json";
import BrandLogo from "@/components/BrandLogo";
import { BRAND_NAME, BRAND_SHOP_ADDRESS } from "@/content/brand";

interface Location {
  id: string;
  cdnId: string;
  title: string;
  slug: string;
  zipcode: string;
  country: string;
  city: string;
  address: string;
  address2: string;
  phone: string;
  phoneParsed: string;
  lat: number;
  lon: number;
  province: string;
  type: string;
  disabled: boolean;
  weeklyHours: { day: string; hours: string }[];
}

const DAY_INDEX_TO_NAME = [
  "Dimanche",
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
];

function todayHours(loc: Location) {
  const name = DAY_INDEX_TO_NAME[new Date().getDay()];
  return loc.weeklyHours?.find((d) => d.day === name);
}

export default function LocationFinder({
  title = (
    <>
      Trouvez votre <strong>{BRAND_NAME}</strong>
    </>
  ),
  eyebrow,
  headingTag: HeadingTag = "h2",
  id,
}: {
  title?: React.ReactNode;
  eyebrow?: React.ReactNode;
  headingTag?: "h1" | "h2";
  /** Anchor for in-page links to this section (e.g. "#nous-trouver"). */
  id?: string;
}) {
  const [locations, setLocations] = useState<Location[]>(initialLocations as Location[]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Location | null>(null);

  useEffect(() => {
    fetch("/api/locations/")
      .then((r) => r.json())
      .then((d) => {
        if (d.items && Array.isArray(d.items) && d.items.length > 0) {
          setLocations(d.items);
        }
      })
      .catch(() => {});
  }, []);

  const results = useMemo(() => {
    const list = locations;
    const q = query.trim().toLowerCase();
    if (!q) return list.slice(0, 30);
    return list
      .filter(
        (l) =>
          l.city.toLowerCase().includes(q) ||
          l.zipcode.toLowerCase().includes(q) ||
          l.title.toLowerCase().includes(q) ||
          l.address.toLowerCase().includes(q)
      )
      .slice(0, 30);
  }, [locations, query]);

  const active = selected ?? results[0] ?? null;

  return (
    <section id={id} className="glb-locaties padding padding--reduce locatiezoeker">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="locatiezoeker" data-testid="glb-locaties">
              {eyebrow ? <p className="hx h--xxx-small">{eyebrow}</p> : null}
              <HeadingTag className={HeadingTag === "h1" ? "h--medium" : undefined}>{title}</HeadingTag>

              {locations.length === 0 ? (
                // No branch published yet (they are added in /admin/bureaux): an
                // invitation to visit the shop instead of a search box that could
                // never find anything. The map shows BRAND_SHOP_ADDRESS once set.
                <div className="locatiezoeker__visit">
                  <div className="locatiezoeker__visit-content">
                    <h3 className="locatiezoeker__visit-title">Venez nous rencontrer en boutique</h3>
                    <p>
                      Un bijou, une pièce ou un lingot à faire estimer, un conseil avant
                      d&rsquo;acheter ou de vendre&nbsp;? Nos spécialistes vous reçoivent dans un
                      cadre calme et discret pour examiner vos objets et répondre à vos questions.
                    </p>
                    <p>
                      Prenez rendez-vous pour être reçu à l&rsquo;heure qui vous convient, ou
                      contactez-nous pour toute question.
                    </p>
                    <div className="locatiezoeker__visit-actions">
                      <Link className="button button--cta" href="/planifiez-votre-rendez-vous/">
                        Prendre un rendez-vous
                      </Link>
                      <Link className="button button--primary" href="/contact/">
                        Nous contacter
                      </Link>
                    </div>
                  </div>
                  <div className="locatiezoeker__visit-map">
                    {BRAND_SHOP_ADDRESS ? (
                      <iframe
                        title={`Plan d'accès — ${BRAND_NAME}`}
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(BRAND_SHOP_ADDRESS)}&hl=fr&z=15&output=embed`}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      />
                    ) : (
                      <div className="locatiezoeker__map-placeholder">
                        <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                          <path d="M12 21s-7-6.2-7-11.5a7 7 0 1 1 14 0C19 14.8 12 21 12 21z" />
                          <circle cx="12" cy="9.5" r="2.5" />
                        </svg>
                        <strong>Plan d&rsquo;accès bientôt disponible</strong>
                        <span>L&rsquo;adresse de la boutique s&rsquo;affichera ici.</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="locatiezoeker__wrap">
                  <div className="locatiezoeker__content">
                    <div className="locatiezoeker__search" data-testid="glb-locaties__zoeken">
                      <div className="form-group">
                        <input
                          type="text"
                          placeholder="Recherche par ville ou code postal"
                          value={query}
                          onChange={(e) => {
                            setQuery(e.target.value);
                            setSelected(null);
                          }}
                        />
                        <div className="after">
                          <div className="button button--square lichtblauw lichtblauw--hover-darken text--wit gico gico-search" />
                        </div>
                      </div>
                    </div>

                    <div className="locatiezoeker__list">
                      {results.length === 0 && (
                        <p className="notice small">Aucun emplacement ne correspond à cette recherche.</p>
                      )}
                      {results.map((loc) => {
                        const today = todayHours(loc);
                        const isOpen = today && today.hours !== "Fermé";
                        const isSelected = active?.id === loc.id;
                        return (
                          <div
                            key={loc.id}
                            className={`locatiezoeker__list-item ${isSelected ? "locatiezoeker__list-item--active" : ""}`}
                            onClick={() => setSelected(loc)}
                            style={{
                              cursor: "pointer",
                              background: isSelected ? "#f0fdf4" : undefined,
                              borderColor: isSelected ? "#86efac" : undefined,
                              transition: "all 0.15s ease",
                            }}
                          >
                            <div className="locatiezoeker__list-item__image">
                              <BrandLogo loading="lazy" />
                            </div>
                            <div className="locatiezoeker__list-item__info">
                              <span className="hx h--xxx-small">{loc.city}</span>
                              <p>
                                {loc.address} {loc.address2}
                              </p>
                              {today && (
                                <p>
                                  <span className={isOpen ? "open" : "closed"}>
                                    {isOpen ? "Ouvert" : "Fermé"}
                                  </span>{" "}
                                  &bull; {today.hours}
                                </p>
                              )}
                            </div>
                            <div className="locatiezoeker__list-item__contact">
                              {loc.phone && (
                                <a className="gico gico-phone" href={`tel:${loc.phoneParsed || loc.phone}`}>
                                  téléphoner {loc.phone}
                                </a>
                              )}
                              <br />
                              <a href={`/planifiez-votre-rendez-vous/?select_location=${loc.cdnId || loc.id}`}>
                                Prendre un rendez-vous
                              </a>
                            </div>
                            <div className="locatiezoeker__list-item__link">
                              <a href={`/${loc.slug.replace(/^\/+/, "")}/`} className="gico-chevron-right" title={loc.title} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="locatiezoeker__map">
                    <section className="maps" data-testid="glb-locaties__map" style={{ borderRadius: "12px", overflow: "hidden", border: "1px solid #e5e7eb", background: "#f8fafc" }}>
                      {active ? (
                        <div style={{ position: "relative" }}>
                          <iframe
                            title={`Carte interactive - ${active.title}`}
                            width="100%"
                            height="420"
                            style={{ border: 0, display: "block", minHeight: "360px" }}
                            loading="lazy"
                            src={`https://maps.google.com/maps?q=${active.lat && active.lon ? `${active.lat},${active.lon}` : encodeURIComponent(`${active.address} ${active.city}`)}&hl=fr&z=15&output=embed`}
                          />
                          <div style={{ padding: "14px 18px", background: "#ffffff", borderTop: "1px solid #e5e7eb", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                            <div>
                              <strong style={{ display: "block", fontSize: "1rem", color: "#111827", fontWeight: 600 }}>{active.title}</strong>
                              <span style={{ color: "#4b5563", fontSize: "0.875rem" }}>📍 {active.address}, {active.city}</span>
                            </div>
                            <div style={{ display: "flex", gap: "8px" }}>
                              <a
                                href={`https://www.google.com/maps/dir//${encodeURIComponent(`${active.address} ${active.city}`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="button button--small lichtblauw"
                                style={{ display: "inline-flex", alignItems: "center", gap: "6px", textDecoration: "none", padding: "8px 14px", borderRadius: "6px", fontSize: "0.85rem", fontWeight: 600 }}
                              >
                                🗺️ Itinéraire
                              </a>
                              <a
                                href={`/${active.slug.replace(/^\/+/, "")}/`}
                                className="button button--small"
                                style={{ display: "inline-flex", alignItems: "center", gap: "6px", textDecoration: "none", padding: "8px 14px", borderRadius: "6px", fontSize: "0.85rem", fontWeight: 600, background: "#f3f4f6", color: "#1f2937", border: "1px solid #d1d5db" }}
                              >
                                Fiche bureau →
                              </a>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="map" style={{ minHeight: 360, display: "flex", alignItems: "center", justifyContent: "center", color: "#9ca3af" }}>
                          Sélectionnez un bureau pour afficher la carte
                        </div>
                      )}
                    </section>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
