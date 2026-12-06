import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
import AppointmentScheduler from "@/components/forms/AppointmentScheduler";
import ServiceHero from "@/components/service/ServiceHero";

export const metadata: Metadata = {
  title: `Planifiez votre rendez-vous | ${BRAND_NAME}`,
  description: `Réservez en ligne votre rendez-vous d’estimation ou de conseil chez ${BRAND_NAME}.`,
};

export const dynamic = "force-dynamic";

export default function RendezVousPage() {
  return (
    <div className="svc">
      <ServiceHero
        eyebrow="Service et contact"
        title={
          <>
            Planifiez votre <strong>rendez-vous</strong>
          </>
        }
        intro="Choisissez le jour et l’heure qui vous conviennent, puis indiquez vos coordonnées : c’est confirmé aussitôt."
        image={{ src: "/images/service/rendez-vous-1200.webp", small: "/images/service/rendez-vous-700.webp", alt: "Une spécialiste présente une bague à une cliente" }}
        crumbs={[{ label: "Service et contact", href: "/contact/" }, { label: "Rendez-vous" }]}
      />

      <section className="svc-section svc-section--soft">
        <div className="svc-container">
          <AppointmentScheduler venueName={BRAND_NAME} />
        </div>
      </section>
    </div>
  );
}
