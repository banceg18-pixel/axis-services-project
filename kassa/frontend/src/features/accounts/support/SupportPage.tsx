import { Link } from 'react-router'
import { BookOpen, LifeBuoy, ShieldAlert } from 'lucide-react'
import { Callout, Card, CardBody, CardHeader, PageHeader } from '@/design-system'

/** Assistance : ressources réellement disponibles, sans engagement de délai de réponse inventé. */
export function SupportPage() {
  return (
    <>
      <PageHeader title="Assistance" description="Ressources et contact." />
      <div className="ks-grid ks-grid--3">
        <Card>
          <CardHeader title="Documentation" level={3} />
          <CardBody className="ks-stack" style={{ gap: 8 }}>
            <BookOpen size={20} aria-hidden="true" />
            <p className="ks-small ks-muted" style={{ margin: 0 }}>
              Intégration de l'API, webhooks et vérification des signatures.
            </p>
            <Link to="/developers">Documentation développeur</Link>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Questions fréquentes" level={3} />
          <CardBody className="ks-stack" style={{ gap: 8 }}>
            <LifeBuoy size={20} aria-hidden="true" />
            <p className="ks-small ks-muted" style={{ margin: 0 }}>
              Paiements tardifs, montants incorrects, commissions et facturation.
            </p>
            <Link to="/faq">Consulter la FAQ</Link>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Nous contacter" level={3} />
          <CardBody className="ks-stack" style={{ gap: 8 }}>
            <ShieldAlert size={20} aria-hidden="true" />
            <p className="ks-small ks-muted" style={{ margin: 0 }}>
              Pour un paiement à rattacher manuellement, indiquez la référence de la demande et le hash de la transaction.
            </p>
            <Link to="/contact">Page de contact</Link>
          </CardBody>
        </Card>
      </div>
      <Callout tone="danger" title="L'assistance ne vous demandera jamais vos secrets">
        Ni phrase de récupération, ni clé privée, ni mot de passe. Toute demande de ce type est une tentative de fraude.
      </Callout>
    </>
  )
}
