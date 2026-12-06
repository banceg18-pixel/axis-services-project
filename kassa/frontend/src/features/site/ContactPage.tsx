import { Link } from 'react-router'
import { BookOpen, ChevronRight, Info, LifeBuoy, ShieldAlert } from 'lucide-react'
import { FeatureCard, Note, PublicPage, Section } from './ui'

export function ContactPage() {
  return (
    <PublicPage
      eyebrow="Contact"
      title="Contact et assistance"
      lead="Besoin d'aide ? Voici comment joindre Kassa, selon que vous avez déjà un compte ou non."
    >
      <div className="ks-split" style={{ alignItems: 'start' }}>
        <Section eyebrow="Vous avez un compte" title="Assistance depuis votre espace">
          <div className="ks-fcard" style={{ gap: 20 }}>
            <span className="ks-icon" aria-hidden="true"><LifeBuoy size={16} /></span>
            <p className="ks-t-body">
              Connectez-vous et ouvrez la page <b>Assistance</b> de votre espace commerçant : vous y retrouverez vos
              informations de compte et le moyen le plus rapide d&apos;obtenir de l&apos;aide sur un paiement précis.
            </p>
            <div>
              <Link to="/login" className="ks-sbtn ks-sbtn--dark">Se connecter</Link>
            </div>
          </div>
        </Section>
        <Section eyebrow="Avant de créer un compte" title="Trouvez une réponse">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <FeatureCard icon={<BookOpen size={16} />} title="Documentation">
              <p className="ks-t-body">La plupart des questions trouvent leur réponse dans la documentation développeur et la FAQ.</p>
              <div className="ks-row" style={{ gap: 20 }}>
                <Link to="/developers" className="ks-more">Documentation <ChevronRight size={16} aria-hidden="true" /></Link>
                <Link to="/faq" className="ks-more">FAQ <ChevronRight size={16} aria-hidden="true" /></Link>
              </div>
            </FeatureCard>
            <FeatureCard delay={0.1} icon={<ShieldAlert size={16} />} title="Signalement de sécurité">
              <p className="ks-t-body">
                Vous pensez avoir découvert une faille ? Contactez-nous de façon responsable avant toute divulgation
                publique, en décrivant précisément le problème.
              </p>
            </FeatureCard>
          </div>
        </Section>
      </div>

      <Note title="Coordonnées à publier avant le lancement" icon={<Info size={16} />}>
        Les canaux de contact publics (adresse d&apos;assistance, délais de réponse) seront publiés ici avant la mise en
        service commerciale. Ils ne sont pas encore définitifs et ne doivent pas être supposés.
      </Note>
    </PublicPage>
  )
}
