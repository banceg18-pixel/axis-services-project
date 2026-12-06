import { StarIcon } from "./Icons";

export default function Banner() {
  return (
    <div className="bg-lilac text-ink">
      <div className="mx-auto flex max-w-site flex-wrap items-center justify-center gap-x-6 gap-y-1 px-5 py-2 text-center text-[13px] font-medium">
        <span className="inline-flex items-center gap-1.5">
          <StarIcon className="h-3 w-3 text-ink" /> Paiement sécurisé
        </span>
        <span className="inline-flex items-center gap-1.5">
          <StarIcon className="h-3 w-3 text-ink" /> Équipes vérifiées &amp; assurées
        </span>
        <span className="inline-flex items-center gap-1.5">
          <StarIcon className="h-3 w-3 text-ink" /> Partout en France
        </span>
      </div>
    </div>
  );
}
