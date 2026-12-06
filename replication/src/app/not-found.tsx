import Button from "@/components/Button";
import Reveal from "@/components/Reveal";

export default function NotFound() {
  return (
    <section className="pt-10 md:pt-16 pb-24 md:pb-32">
      <div className="mx-auto max-w-[1320px] px-5 md:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <Reveal>
            <div>
              <p className="font-black tracking-tight text-[22vw] sm:text-[14vw] lg:text-[9vw] xl:text-[130px] leading-[0.85] text-accent">
                404
              </p>
              <p className="font-black uppercase tracking-tight text-[10vw] sm:text-[6vw] lg:text-[3.5vw] xl:text-[52px] leading-[1] mt-2">
                Page not found
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.15} className="lg:max-w-sm lg:text-right">
            <p className="text-muted">
              The page you&rsquo;re looking for doesn&rsquo;t exist or may
              have been moved. Don&rsquo;t worry — let&rsquo;s get you back on
              track.
            </p>
            <div className="mt-6 inline-flex">
              <Button href="/">Back To Home</Button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
