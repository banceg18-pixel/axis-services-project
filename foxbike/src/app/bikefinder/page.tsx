import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { navigation } from "@/data/navigation";

export default function BikefinderPage() {
  return (
    <>
      <PageHeader
        title="Bikefinder"
        subtitle="Not sure which bike fits you? Browse by category to narrow it down."
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {navigation
            .filter((c) => c.subcategories.length)
            .map((c) => (
              <div key={c.slug} className="rounded-2xl bg-neutral-100 p-6">
                <h2 className="text-lg font-bold text-navy-900">{c.label}</h2>
                <p className="mt-1 text-sm text-navy-700/60">{c.tagline}</p>
                <Button href={`/${c.slug}`} className="mt-4">
                  Browse {c.label}
                </Button>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}
