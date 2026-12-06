'use client';

/** Rouvre la bannière de consentement (efface le choix mémorisé puis recharge). */
export function CookieSettingsButton({ className }: { className?: string }) {
  function reopen() {
    try {
      localStorage.removeItem('cdo-cookie-consent');
    } catch {}
    window.location.reload();
  }
  return (
    <button type="button" className={className} onClick={reopen}>
      Paramétrage des cookies
    </button>
  );
}

export default CookieSettingsButton;
