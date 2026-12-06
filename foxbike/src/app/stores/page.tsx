import { PageHeader } from "@/components/ui/PageHeader";
import { MapPin, Mail } from "lucide-react";
import { stores } from "@/data/brands";

export default function StoresPage() {
  return (
    <>
      <PageHeader title="Local Stores" subtitle="Visit us in person across Bavaria." />
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-4 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-3">
        {stores.map((store) => (
          <div key={store.name} className="rounded-2xl bg-neutral-100 p-6">
            <h2 className="text-lg font-bold text-navy-900">{store.name}</h2>
            <p className="mt-3 flex items-start gap-2 text-sm text-navy-700/70">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {store.street}
                <br />
                {store.zip} {store.city}
              </span>
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-navy-700/70">
              <Mail className="h-4 w-4 shrink-0" />
              {store.email}
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
