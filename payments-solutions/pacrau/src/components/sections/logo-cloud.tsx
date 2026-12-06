import { Container } from "@/components/layout/container";

const merchants = [
  "NovaMart",
  "Lumière",
  "Orbit",
  "Craftly",
  "Vinea",
  "Zephyr",
  "Maison K",
  "Pixela",
];

export function LogoCloud() {
  return (
    <section className="border-y border-border/60 bg-muted/30 py-10">
      <Container>
        <p className="text-center text-sm text-muted-foreground">
          Des commerçants de toutes tailles encaissent déjà en crypto avec Pacrau
        </p>
        <div className="relative mt-7 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <div className="flex w-max animate-marquee items-center gap-14">
            {[...merchants, ...merchants].map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="font-display whitespace-nowrap text-xl font-semibold text-foreground/35"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
