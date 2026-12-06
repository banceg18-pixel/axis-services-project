import { ButtonLink } from "@/components/ui/Button";
import { Cta } from "@/components/sections/Cta";
import { notFound as content } from "@/data/site";

export default function NotFound() {
  return (
    <>
      <section className="flex min-h-[70vh] items-center justify-center bg-ink px-6 pt-20 text-center text-white">
        <div className="max-w-xl">
          <p className="display-wordmark text-[clamp(5rem,20vw,12rem)] leading-none">
            {content.code}
          </p>
          <h1 className="mt-4 text-[clamp(1.6rem,3.5vw,2.4rem)] font-medium">
            {content.title}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-white/60">
            {content.subtitle}
          </p>
          <ButtonLink href={content.cta.href} variant="accent" className="mt-7">
            {content.cta.label}
          </ButtonLink>
        </div>
      </section>
      <Cta />
    </>
  );
}
