import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { brands } from "@/data/brands";

export function BrandsSection() {
  return (
    <section className="py-14">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-8">
        <h2 className="mb-8 text-center text-2xl font-extrabold text-navy-900 sm:text-3xl">
          Our top brands
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex h-32 items-center justify-center rounded-xl bg-neutral-100 p-6 transition-transform hover:-translate-y-1"
            >
              <div className="relative h-full w-full">
                <Image
                  src={brand.logo}
                  alt={brand.name}
                  fill
                  className="object-contain"
                  sizes="200px"
                />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Button href="/brands">Show all brands</Button>
        </div>
      </div>
    </section>
  );
}
