import Link from "next/link";
import { ArrowIcon, StarIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="container-site flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">
        <StarIcon className="h-3.5 w-3.5 text-sunny" /> Erreur 404
      </p>
      <h1 className="mt-6 max-w-3xl text-5xl leading-[0.95] sm:text-6xl lg:text-8xl">
        Cette page est introuvable
      </h1>
      <p className="mt-6 max-w-xl text-lg text-ink/65">
        Le lien est peut-être erroné ou la page a été déplacée.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/espace-client/nouvelle-demande" className="btn btn-primary">
          Créer ma demande <ArrowIcon className="h-5 w-5" />
        </Link>
        <Link href="/" className="btn btn-ghost">
          Retour à l'accueil
        </Link>
      </div>
    </section>
  );
}
