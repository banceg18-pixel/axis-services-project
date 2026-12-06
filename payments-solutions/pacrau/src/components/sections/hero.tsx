import { Container } from "@/components/layout/container";
import { HeroCta } from "@/components/sections/hero-cta";
import { CheckoutMock } from "@/components/sections/checkout-mock";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Atmosphere */}
      <div className="brand-glow pointer-events-none absolute inset-0 -z-10" />
      <div className="grid-lines pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      <Container className="grid items-center gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div className="text-center lg:text-left">
          <span className="inline-flex animate-[pacrau-rise_0.6s_ease-out_both] items-center gap-2 rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-brand" />
            Paiements crypto non-custodiaux
          </span>

          <h1 className="font-display mt-5 animate-[pacrau-rise_0.6s_ease-out_both] text-balance text-4xl font-semibold leading-[1.04] tracking-tight [animation-delay:80ms] sm:text-5xl lg:text-6xl">
            Encaissez en crypto.{" "}
            <span className="text-brand-strong">Gardez le contrôle</span> de vos
            fonds.
          </h1>

          <p className="mx-auto mt-5 max-w-xl animate-[pacrau-rise_0.6s_ease-out_both] text-pretty text-base leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-lg lg:mx-0">
            Pacrau est la passerelle de paiement non-custodiale pour les
            commerçants. Acceptez l&apos;USDT, suivez chaque transaction on-chain
            en temps réel, et recevez vos fonds directement dans votre wallet.
          </p>

          <div className="mt-8 flex animate-[pacrau-rise_0.6s_ease-out_both] justify-center [animation-delay:240ms] lg:justify-start">
            <HeroCta />
          </div>

          <p className="mt-3 animate-[pacrau-rise_0.6s_ease-out_both] text-xs text-muted-foreground [animation-delay:300ms]">
            Sans carte bancaire · Vos fonds, jamais les nôtres · Annulez à tout
            moment
          </p>
        </div>

        <div className="relative animate-[pacrau-rise_0.7s_ease-out_both] [animation-delay:200ms] lg:pl-6">
          <CheckoutMock />
        </div>
      </Container>
    </section>
  );
}
