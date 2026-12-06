import { Reveal } from "@/components/reveal";
import { PrimaryButton } from "@/components/cta";

/** Closing CTA banner with the Fuse blue-glow gradient. Reused on most pages. */
export function CtaBanner({
  title = "Commencez à accepter les paiements en crypto dès aujourd'hui",
  body = "Rejoignez les commerçants qui encaissent en USDT avec Pacrau. L'intégration prend quelques minutes et vos fonds restent sous votre contrôle.",
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="pb-16 md:pb-24">
      <div className="fuse-container">
        <Reveal className="relative overflow-hidden rounded-[2rem] border border-border px-6 py-16 text-center md:px-16 md:py-24">
          <div
            aria-hidden
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(120% 120% at 50% 0%, #cdeafd 0%, #e8f5fd 35%, #ffffff 80%)",
            }}
          />
          <h2 className="fuse-h2 mx-auto max-w-3xl text-balance">{title}</h2>
          <p className="fuse-lead mx-auto mt-5 max-w-xl text-pretty">{body}</p>
          <div className="mt-8 flex flex-col items-center gap-3">
            <PrimaryButton href="/contact">Créer mon compte</PrimaryButton>
            <p className="text-[0.85rem] text-muted-foreground">
              Sans engagement · Vos fonds restent dans votre portefeuille
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
