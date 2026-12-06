const LOGOS = [
  { name: "logo-betalen-in-de-winkel-fr", label: "Paiement en boutique", width: 97, height: 27 },
  { name: "logo-mastercard", label: "Mastercard", width: 350, height: 350 },
  { name: "logo-pin", label: "Paiement par carte", width: 127, height: 87 },
];

// The logos load as images: inlined, they added ~110 KB of markup (the "pin"
// logo alone is 79 KB) to every page, twice over with React's page data,
// instead of being downloaded once and cached. Nothing restyles their inside.
export default function PaymentLogos() {
  return (
    <section className="payment-logobalk">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="payment-logobalk__inner">
              {LOGOS.map(({ name, label, width, height }) => (
                <span key={name} className={name}>
                  <img
                    src={`/icons/payment/${name}.svg`}
                    alt={`Moyen de paiement : ${label}`}
                    // Intrinsic ratio: the row keeps its height while the logos load.
                    width={width}
                    height={height}
                    loading="lazy"
                    decoding="async"
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
