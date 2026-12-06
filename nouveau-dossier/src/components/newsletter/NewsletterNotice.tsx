import Link from "next/link";

/** The newsletter pages' message card (confirmation, unsubscribe, check your inbox). */
export default function NewsletterNotice({
  tone,
  title,
  children,
}: {
  tone: "success" | "info" | "error";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="svc">
      <section className="svc-section svc-section--soft nl-page">
        <div className="svc-container">
          <div className="svc-card svc-success nl-card" data-tone={tone}>
            <span className="svc-success__icon" aria-hidden="true">
              {tone === "success" ? (
                <svg viewBox="0 0 24 24" width="28" height="28"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : tone === "info" ? (
                <svg viewBox="0 0 24 24" width="28" height="28"><path d="M4 6h16v12H4zM4 7l8 6 8-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : (
                <svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 7v6M12 16.5v.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
              )}
            </span>
            <h1 className="svc-success__title">{title}</h1>
            {children}
            <div className="svc-success__actions">
              <Link className="svc-btn svc-btn--primary" href="/actualites/">
                Voir les actualités
              </Link>
              <Link className="svc-btn svc-btn--ghost" href="/">
                Retour à l&rsquo;accueil
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
