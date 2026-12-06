import { PARTNERS } from "@/data/partners";

// Bandeau de logos défilant (marquee). La piste contient deux copies de la liste
// pour une boucle continue ; l'animation CSS translate de 0 à -50 %.
export function Partners({ bg = "white" }: { bg?: "white" | "ice" }) {
  const items = [...PARTNERS, ...PARTNERS];
  return (
    <section className={bg === "ice" ? "bg-ice" : "bg-white"}>
      <div className="container-x pt-14 md:pt-16">
        <p className="text-center text-sm font-medium uppercase tracking-wide text-navy/45">
          Nous comparons les offres de nos banques partenaires
        </p>
      </div>

      <div className="marquee mt-8 pb-14 md:pb-16" aria-label="Banques partenaires">
        <ul className="marquee__track">
          {items.map((p, i) => (
            <li key={`${p.name}-${i}`} aria-hidden={i >= PARTNERS.length}>
              <div className="flex h-[76px] w-[180px] items-center justify-center rounded-xl border border-ice-2 bg-white px-6">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.logo}
                  alt={p.name}
                  loading="lazy"
                  className="max-h-9 w-auto max-w-full object-contain opacity-80 transition-opacity duration-300 hover:opacity-100"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
