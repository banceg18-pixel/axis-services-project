import { PrimaryButton, SecondaryButton } from "@/components/cta";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[70vh] items-center overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 30%, rgba(43,167,255,0.12) 0%, rgba(255,255,255,0) 70%)",
        }}
      />
      <div className="fuse-container text-center">
        <p className="fuse-eyebrow justify-center">
          <span className="size-1.5 rounded-full bg-brand-blue" aria-hidden /> Error 404
        </p>
        <p
          className="mx-auto mt-6 font-medium leading-none text-[var(--ink)]"
          style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(5rem, 18vw, 10rem)" }}
        >
          404
        </p>
        <h1 className="fuse-h3 mt-2 text-[var(--ink)]">Sorry, this page couldn&apos;t be found.</h1>
        <p className="fuse-lead mx-auto mt-4 max-w-md text-pretty">
          The page you&apos;re looking for doesn&apos;t exist or may have been moved. Let&apos;s get
          you back on track.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <PrimaryButton href="/">Back to home</PrimaryButton>
          <SecondaryButton href="/contact">Contact support</SecondaryButton>
        </div>
      </div>
    </section>
  );
}
