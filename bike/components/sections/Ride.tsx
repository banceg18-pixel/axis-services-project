import { Reveal } from "@/components/animations/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LazyVideo } from "@/components/ui/LazyVideo";
import { ride } from "@/data/site";

export function Ride() {
  return (
    <section id="ride" className="bg-paper pb-20 lg:pb-28">
      <div className="container-px">
        <SectionHeading
          eyebrow={ride.eyebrow}
          title={ride.title}
          subtitle={ride.subtitle}
        />

        <Reveal delay={0.1}>
          <div className="mt-10 overflow-hidden rounded-card bg-white p-3 shadow-sm">
            <LazyVideo
              src={ride.video}
              poster={ride.poster}
              ariaLabel="FoxBike cycle in motion"
              className="h-[320px] w-full rounded-xl object-cover sm:h-[460px] lg:h-[560px]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
