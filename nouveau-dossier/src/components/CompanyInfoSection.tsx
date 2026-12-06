import { BRAND_ADDRESS, BRAND_COMPANY, BRAND_EMAIL, BRAND_NAME, BRAND_PHONE, BRAND_SIREN, BRAND_VAT } from "@/content/brand";

/**
 * "Informations sur l'entreprise" block of the contact page, in the theme's own
 * heading + column layout. Every value is a placeholder to fill in with the
 * publisher's verified details.
 */
export default function CompanyInfoSection() {
  return (
    <>
      <section className="glb-koptekst padding padding--reduce text--center">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <h2>
                Informations sur l&rsquo;entreprise <strong>{BRAND_NAME.toUpperCase()}</strong>
              </h2>
            </div>
          </div>
        </div>
      </section>
      <section className="glb-layout padding pt-none">
        <div className="container">
          <div className="row">
            <div className="glb-tekstblok padding innerblock col-lg-4">
              <h4>Siège social</h4>
              <p>
                <strong>{BRAND_NAME} ({BRAND_COMPANY})</strong>
                <br />
                {BRAND_ADDRESS}
              </p>
            </div>
            <div className="glb-tekstblok padding innerblock col-lg-4">
              <h4>Immatriculation</h4>
              <p>
                SIREN : {BRAND_SIREN}
                <br />
                N° de TVA : {BRAND_VAT}
              </p>
            </div>
            <div className="glb-tekstblok padding innerblock col-lg-4">
              <h4>Coordonnées</h4>
              <p>
                Téléphone : {BRAND_PHONE?.display}
                <br />
                E-mail : {BRAND_EMAIL}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
