import type { ReactNode } from 'react'
import { DraftBanner, PublicPage, Reveal } from './ui'

/** Article d'un document juridique. */
function Article({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Reveal as="section" y={8}>
      <h2>{title}</h2>
      <p>{children}</p>
    </Reveal>
  )
}

export function TermsPage() {
  return (
    <PublicPage legal eyebrow="Juridique" title="Conditions d'utilisation" lead="Les règles d'utilisation du service Kassa. Version préliminaire, à faire valider avant tout usage commercial.">
      <DraftBanner />
      <Article title="1. Objet">
        Kassa est une plateforme non custodiale qui aide les commerçants à recevoir des paiements en USDT (TRC-20) sur le
        réseau TRON : création de demandes de paiement, pages de paiement hébergées, vérification des transactions et suivi
        des commissions. Kassa ne détient à aucun moment les fonds des commerçants ou de leurs clients.
      </Article>
      <Article title="2. Compte et éligibilité">
        L&apos;utilisation du service suppose la création d&apos;un compte avec des informations exactes et à jour. Vous êtes
        responsable de la confidentialité de vos identifiants et de l&apos;activité de votre compte. Des contrôles d&apos;identité
        (KYC/KYB) et des restrictions géographiques pourront être exigés avant la mise en production.
      </Article>
      <Article title="3. Rôle de Kassa">
        Kassa facilite la détection et la vérification des paiements, mais n&apos;est pas partie au contrat de vente entre vous
        et votre client. Les fonds sont transférés directement du client vers votre adresse. Kassa ne garantit pas les actions
        d&apos;un tiers ni l&apos;irréversibilité d&apos;une transaction au-delà de ce que permet la blockchain TRON.
      </Article>
      <Article title="4. Commissions">
        Kassa calcule une commission sur les paiements confirmés et vous la facture périodiquement. Les taux, la périodicité et
        les modalités de règlement sont précisés dans votre espace et dans la politique de paiements. Ils sont configurables et
        seront validés avant tout lancement commercial.
      </Article>
      <Article title="5. Usage acceptable">
        Vous vous engagez à ne pas utiliser Kassa à des fins illégales, frauduleuses ou en violation des règles applicables aux
        actifs numériques. Kassa peut suspendre un compte en cas d&apos;impayé ou d&apos;usage abusif, sans supprimer les données
        ni les paiements déjà enregistrés.
      </Article>
      <Article title="6. Limitation de responsabilité et évolutions">
        Le service est fourni « en l&apos;état » pendant sa phase de développement. Ces conditions pourront évoluer ; leur version
        définitive devra être validée juridiquement avant toute mise en service commerciale.
      </Article>
    </PublicPage>
  )
}

export function PrivacyPage() {
  return (
    <PublicPage legal eyebrow="Juridique" title="Politique de confidentialité" lead="Comment Kassa traite vos données. Version préliminaire, à faire valider avant tout usage commercial.">
      <DraftBanner />
      <Article title="1. Données que nous traitons">
        Informations de compte (nom, adresse e-mail), informations d&apos;entreprise nécessaires à la facturation, adresses
        publiques TRON que vous associez, demandes de paiement et transactions constatées sur la blockchain. Kassa ne demande
        et ne stocke <b>jamais</b> de clé privée ni de phrase de récupération.
      </Article>
      <Article title="2. Finalités">
        Fournir le service (création et suivi des paiements, facturation des commissions), sécuriser les comptes, respecter
        d&apos;éventuelles obligations légales, et vous informer (notifications, e-mails de service). Nous ne collectons pas de
        données personnelles inutiles au service.
      </Article>
      <Article title="3. Partage">
        Nous faisons appel à des prestataires techniques (hébergement, fournisseur d&apos;accès à la blockchain, envoi d&apos;e-mails)
        agissant pour notre compte. Les données blockchain sont, par nature, publiques. Nous ne vendons pas vos données.
      </Article>
      <Article title="4. Conservation et sécurité">
        Les données sont conservées le temps nécessaire au service et aux obligations légales applicables. Les mesures de
        sécurité sont décrites sur la page Sécurité. Les secrets 2FA et données sensibles sont chiffrés ; les sauvegardes sont
        protégées.
      </Article>
      <Article title="5. Vos droits">
        Selon la réglementation applicable, vous pourrez disposer de droits d&apos;accès, de rectification et de suppression. Les
        modalités d&apos;exercice seront précisées avant la mise en service commerciale, de même que l&apos;analyse de conformité
        (dont le RGPD le cas échéant).
      </Article>
    </PublicPage>
  )
}

export function PaymentsPolicyPage() {
  return (
    <PublicPage legal eyebrow="Juridique" title="Politique de paiements et remboursements" lead="Le fonctionnement des paiements, des commissions et des remboursements. Version préliminaire, à faire valider.">
      <DraftBanner />
      <Article title="1. Flux des fonds">
        Le client paie directement votre adresse TRON. Vous recevez l&apos;intégralité des USDT. Kassa ne détient pas les fonds et
        n&apos;intervient pas dans le transfert lui-même.
      </Article>
      <Article title="2. Confirmation d&apos;un paiement">
        Un paiement est considéré comme confirmé uniquement après vérification indépendante sur la blockchain et finalité du
        bloc. Une page de paiement n&apos;affiche jamais « confirmé » avant la confirmation côté serveur.
      </Article>
      <Article title="3. Paiements insuffisants, excédentaires ou tardifs">
        Ces cas sont détectés et signalés, jamais ignorés. Un paiement reçu après expiration est traité selon une politique
        définie, et peut être placé en vérification manuelle.
      </Article>
      <Article title="4. Commissions et règlements">
        Les commissions dues sont enregistrées dans un registre comptable et facturées périodiquement. Un règlement n&apos;est
        confirmé qu&apos;après vérification on-chain ; une même commission n&apos;est jamais facturée deux fois.
      </Article>
      <Article title="5. Remboursements">
        Les remboursements à un client relèvent de la relation entre le commerçant et son client ; Kassa, non custodial, ne peut
        pas initier de remboursement à votre place. La politique applicable aux ajustements de commissions sera précisée et
        validée avant la mise en service commerciale.
      </Article>
    </PublicPage>
  )
}
