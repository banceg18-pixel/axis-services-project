"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="shop">
      <div className="shop__container" style={{ textAlign: "center", padding: "80px 20px" }}>
        <h1 style={{ fontSize: "2.2rem", marginBottom: "16px", color: "var(--color-navy, #1f3352)" }}>
          Une erreur temporaire est survenue
        </h1>
        <p style={{ fontSize: "1.1rem", color: "#64748b", maxWidth: "560px", margin: "0 auto 32px" }}>
          Nous mettons tout en œuvre pour rétablir cette page au plus vite.
        </p>
        <div style={{ display: "flex", gap: "16px", justifyContent: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => reset()}
            className="shop-button shop-button--primary"
            style={{ padding: "12px 24px", cursor: "pointer" }}
          >
            Réessayer
          </button>
          <Link
            href="/boutique/"
            className="shop-button shop-button--ghost"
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
