import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { stores } from "@/data/brands";

// The original site renders an interactive vector map of Bavaria with a pin
// per store. We approximate it here with a simplified pin layout over a
// gradient panel, since the source SVG map data isn't something we can
// faithfully extract from a live render.
export function StoresBanner() {
  return (
    <section className="relative overflow-hidden bg-teal-900">
      <div className="skew-diagonal-reverse absolute inset-0 bg-gradient-to-br from-teal-800 to-teal-950" aria-hidden />
      <div className="relative mx-auto grid max-w-[1600px] grid-cols-1 items-center gap-10 px-6 py-16 sm:px-10 md:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-widest text-lime-400">
            #wirhabendeinbike
          </p>
          <h2 className="heading-condensed mt-2 text-4xl italic text-white sm:text-5xl">
            BAVARIA&rsquo;S BIKE SHOP
          </h2>
          <p className="mt-4 max-w-md text-white/80">
            For more than 35 years we are your competent partner for high-quality bicycles and
            e-bikes in Bavaria. We offer professional assembly, save delivery and a Europe-wide
            best price guarantee for bicycles.
          </p>
          <Button href="/stores" variant="white" className="mt-6">
            To our Stores
          </Button>
        </div>

        <div className="relative mx-auto grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-3">
          {stores.map((store) => (
            <div
              key={store.name}
              className="flex flex-col items-center gap-2 rounded-xl bg-white/10 p-4 text-center text-white backdrop-blur-sm"
            >
              <MapPin className="h-5 w-5 text-lime-400" />
              <span className="text-xs font-semibold leading-tight">{store.city}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
