export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="border-b border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-8">
        <h1 className="text-3xl font-extrabold text-navy-900 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-navy-700/70">{subtitle}</p>}
      </div>
    </div>
  );
}
