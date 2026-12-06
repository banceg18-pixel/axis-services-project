import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { brands } from "@/data/brands";

export default function BrandsPage() {
  return (
    <>
      <PageHeader title="Our brands" subtitle="Top manufacturers we carry." />
      <div className="mx-auto max-w-[1600px] px-4 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex h-32 items-center justify-center rounded-xl bg-neutral-100 p-6"
            >
              <div className="relative h-full w-full">
                <Image src={brand.logo} alt={brand.name} fill className="object-contain" sizes="200px" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
