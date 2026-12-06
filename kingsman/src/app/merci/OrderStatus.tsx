"use client";

import { useEffect, useState } from "react";
import { HelpCard, PageActions, PageHero } from "@/components/layout/PageHero";
import { Icon } from "@/components/ui/Icon";
import type { IconName } from "@/content/types";
import { EMAIL } from "@/content/kingsman";
import { formatPrice } from "@/content/offers";
import styles from "./merci.module.css";

type State =
  | { kind: "loading" }
  | { kind: "paid"; email: string | null; total: number | null }
  | { kind: "open" }
  | { kind: "unknown" };

const BADGE: Record<State["kind"], { icon: IconName; label: string }> = {
  loading: { icon: "clock", label: "Vérification" },
  paid: { icon: "check", label: "Paiement reçu" },
  open: { icon: "card", label: "Paiement en attente" },
  unknown: { icon: "package", label: "Commande" },
};

/** Reads the Stripe session id from the return URL and shows the order result. */
export function OrderStatus() {
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("session_id");
    if (!id) {
      setState({ kind: "unknown" });
      return;
    }
    fetch(`/api/checkout/?session_id=${encodeURIComponent(id)}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { status: string; paid: boolean; email: string | null; total: number | null }) =>
        setState(d.paid || d.status === "complete" ? { kind: "paid", email: d.email, total: d.total } : { kind: "open" }),
      )
      .catch(() => setState({ kind: "unknown" }));
  }, []);

  const badge = (
    <p className={styles.badge} data-kind={state.kind}>
      <span className={styles.badgeIcon} aria-hidden="true">
        <Icon name={BADGE[state.kind].icon} size={18} />
      </span>
      {BADGE[state.kind].label}
    </p>
  );

  const hero =
    state.kind === "paid"
      ? {
          title: (
            <>
              Merci, votre commande est <span className="accent">confirmée.</span>
            </>
          ),
          text: `${state.total ? `Paiement de ${formatPrice(state.total)} reçu. ` : ""}${
            state.email ? `Un récapitulatif a été envoyé à ${state.email}.` : "Un récapitulatif vous a été envoyé par e-mail."
          }`,
        }
      : state.kind === "open"
        ? {
            title: (
              <>
                Le paiement n&apos;a pas été <span className="accent">finalisé.</span>
              </>
            ),
            text: "Aucun montant n'a été débité. Vous pouvez reprendre votre commande à tout moment.",
          }
        : state.kind === "unknown"
          ? {
              title: (
                <>
                  Commande <span className="accent">introuvable.</span>
                </>
              ),
              text: `Si vous venez de payer, vérifiez votre boîte e-mail ou écrivez-nous sur WhatsApp ou à ${EMAIL} : nous retrouverons votre commande.`,
            }
          : { title: "Vérification de votre paiement…", text: "Un instant, nous interrogeons notre prestataire de paiement sécurisé." };

  return (
    <>
      <div aria-live="polite">
        <PageHero badge={badge} title={hero.title} text={hero.text}>
          {state.kind === "loading" ? null : (
            <PageActions
              primary={state.kind === "paid" ? { label: "Retour à l'accueil", href: "/" } : { label: "Reprendre ma commande", href: "/#offres" }}
              secondary={state.kind === "paid" ? { label: "Lire les avis", href: "/#avis" } : { label: "Retour à l'accueil", href: "/" }}
            />
          )}
        </PageHero>
      </div>

      {state.kind === "paid" ? (
        <section className={styles.next} aria-labelledby="next-steps">
          <h2 id="next-steps" className={styles.heading}>
            Et maintenant ?
          </h2>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepIcon} aria-hidden="true">
                <Icon name="mail" size={22} />
              </span>
              <h3>Confirmation</h3>
              <p>Votre reçu et le détail de la commande arrivent par e-mail.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepIcon} aria-hidden="true">
                <Icon name="package" size={22} />
              </span>
              <h3>Préparation</h3>
              <p>Votre colis est préparé dans un emballage neutre et discret.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepIcon} aria-hidden="true">
                <Icon name="truck" size={22} />
              </span>
              <h3>Livraison ou retrait</h3>
              <p>Livré chez vous — en 24 h pour le Trio — ou prêt pour le retrait gratuit.</p>
            </li>
          </ol>
        </section>
      ) : (
        <div className={styles.spacer} />
      )}

      <HelpCard title="Une question sur votre commande ?" />
    </>
  );
}
