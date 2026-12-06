import Link from "next/link";
import { BRAND_NAME } from "@/content/brand";

export const metadata = {
  title: `Page introuvable | ${BRAND_NAME}`,
};

export default function NotFound() {
  return (
    <div className="shop">
      <div className="shop__container" style={{ textAlign: "center", padding: "80px 20px" }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "16px", color: "var(--color-navy, #1f3352)" }}>
          Page introuvable
        </h1>
        <p style={{ fontSize: "1.1rem", color: "#64748b", maxWidth: "560px", margin: "0 auto 32px" }}>
          La page ou le produit que vous recherchez n&apos;existe plus ou a été déplacé.
        </p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href="/boutique/"
            className="shop-button shop-button--primary"
            style={{ padding: "12px 24px", textDecoration: "none" }}
          >
            Voir la boutique
          </Link>
          <Link
            href="/"
            className="shop-button shop-button--ghost"
            style={{ padding: "12px 24px", textDecoration: "none" }}
          >
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
