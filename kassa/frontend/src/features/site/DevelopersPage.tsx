import { Link } from 'react-router'
import { Gauge, Repeat, Terminal } from 'lucide-react'
import { CodeBlock } from '@/design-system'
import { FeatureCard, Note, PublicPage, Reveal, Section } from './ui'

const ENDPOINTS: Array<[string, string, string]> = [
  ['POST', '/api/v1/payment-requests', 'Créer une demande de paiement (idempotent).'],
  ['GET', '/api/v1/payment-requests', 'Lister vos demandes de paiement.'],
  ['GET', '/api/v1/payment-requests/{id}', 'Détail d’une demande et de ses paiements.'],
  ['POST', '/api/v1/payment-requests/{id}/cancel', 'Annuler une demande en attente.'],
  ['GET', '/api/v1/transactions', 'Lister les transferts constatés sur la blockchain.'],
  ['GET', '/api/v1/fees', 'Consulter les commissions calculées.'],
  ['GET', '/api/v1/invoices', 'Lister vos factures de commissions.'],
  ['GET', '/api/v1/webhook-endpoints', 'Gérer vos points de terminaison de webhooks.'],
]

const EVENTS = [
  'payment.created', 'payment.detected', 'payment.confirmed', 'payment.underpaid', 'payment.overpaid',
  'payment.expired', 'payment.failed', 'payment.cancelled', 'payment.review_required',
  'invoice.issued', 'invoice.partially_paid', 'invoice.paid', 'invoice.overdue',
]

const CREATE_EXAMPLE = `curl -X POST https://api.kassa.example/api/v1/payment-requests \\
  -H "Authorization: Bearer kssa_test_XXXXXXXX_..." \\
  -H "Idempotency-Key: CMD-1042" \\
  -H "Content-Type: application/json" \\
  -d '{
    "amount": "100",
    "merchant_order_ref": "CMD-1042",
    "description": "Commande 1042"
  }'`

const WEBHOOK_EXAMPLE = `// En-tête reçu : Kassa-Signature: t=1730246400,v1=<hex>
// Recalculez le HMAC-SHA256 sur "{t}.{corps brut}" et comparez (constant-time).
import crypto from 'node:crypto'

function verify(rawBody, header, secret, toleranceSec = 300) {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=')))
  const expected = crypto
    .createHmac('sha256', secret)
    .update(parts.t + '.' + rawBody)
    .digest('hex')
  const fresh = Math.abs(Date.now() / 1000 - Number(parts.t)) <= toleranceSec
  return fresh && crypto.timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected))
}`

export function DevelopersPage() {
  return (
    <PublicPage
      eyebrow="Développeurs"
      title="Intégrez les paiements USDT en quelques appels."
      muted={['en', 'quelques', 'appels.']}
      lead="L'API REST de Kassa (/api/v1) permet de créer des demandes de paiement depuis votre application et d'être notifié par webhook à chaque changement de statut."
      actions={
        <>
          <Link to="/register" className="ks-sbtn ks-sbtn--dark">Créer une clé de test</Link>
          <a href="#webhooks" className="ks-sbtn ks-sbtn--light">Webhooks</a>
        </>
      }
    >
      <div className="ks-split" style={{ alignItems: 'start' }}>
        <Section eyebrow="Authentification" title="Une clé, un mode">
          <div className="ks-fcard" style={{ gap: 16 }}>
            <p className="ks-t-body">
              Chaque requête porte une clé API dans l&apos;en-tête <code>Authorization</code>. Le mode (test ou production)
              est déterminé par la clé, jamais par la requête. La clé complète n&apos;est affichée qu&apos;une fois, à sa
              création ; Kassa n&apos;en conserve qu&apos;une empreinte.
            </p>
            <CodeBlock label="En-tête d'authentification">{`Authorization: Bearer kssa_test_XXXXXXXX_................................`}</CodeBlock>
            <p className="ks-t-small">
              Portées (scopes) disponibles : <code>payment_requests:read|write</code>, <code>transactions:read</code>,
              {' '}<code>invoices:read</code>, <code>fees:read</code>, <code>webhooks:read|write</code>.
            </p>
          </div>
        </Section>
        <Section
          eyebrow="Premier appel"
          title="Créer une demande de paiement"
          description="POST /api/v1/payment-requests — l'en-tête Idempotency-Key évite tout doublon si la requête est rejouée."
        >
          <Reveal><CodeBlock label="Exemple de création">{CREATE_EXAMPLE}</CodeBlock></Reveal>
        </Section>
      </div>

      <Section eyebrow="Référence" title="Points de terminaison principaux">
        <Reveal style={{ overflowX: 'auto' }}>
          <table className="ks-compare">
            <thead>
              <tr><th>Méthode</th><th style={{ textAlign: 'left' }}>Chemin</th><th style={{ textAlign: 'left' }}>Description</th></tr>
            </thead>
            <tbody>
              {ENDPOINTS.map(([method, path, desc]) => (
                <tr key={method + path}>
                  <td className="mono">{method}</td>
                  <td className="mono" style={{ textAlign: 'left', whiteSpace: 'nowrap' }}>{path}</td>
                  <td style={{ textAlign: 'left' }}>{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </Section>

      <Section eyebrow="Fiabilité" title="Idempotence et limitation de débit">
        <div className="ks-fgrid">
          <FeatureCard icon={<Repeat size={16} />} title="Idempotence">
            <p className="ks-t-body">
              <code>POST /payment-requests</code> exige un en-tête <code>Idempotency-Key</code> (par exemple votre
              identifiant de commande). Pendant 24 h, la même clé renvoie la réponse d&apos;origine ; une clé réutilisée
              avec un corps différent renvoie <code>409</code>.
            </p>
          </FeatureCard>
          <FeatureCard delay={0.1} icon={<Gauge size={16} />} title="Limitation de débit">
            <p className="ks-t-body">
              Les appels sont limités à 100 requêtes par minute et par clé (en-têtes <code>X-RateLimit-*</code>) ;
              au-delà, Kassa renvoie <code>429</code> avec <code>Retry-After</code>.
            </p>
          </FeatureCard>
        </div>
      </Section>

      <div id="webhooks" style={{ scrollMarginTop: 96 }}>
        <Section eyebrow="Webhooks" title="Notifications signées" description="Recevez une notification signée à chaque changement de statut, avec nouvelles tentatives en cas d'échec.">
          <div className="ks-split" style={{ alignItems: 'start' }}>
            <Reveal className="ks-fcard" style={{ gap: 16 }}>
              <div className="ks-row" style={{ gap: 8 }}>
                {EVENTS.map((e) => (
                  <code key={e} className="ks-pill2" style={{ padding: '6px 12px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{e}</code>
                ))}
              </div>
              <p className="ks-t-small">
                Vérifiez toujours la signature avant de traiter un événement, et traitez-le de façon idempotente
                (chaque événement porte un identifiant unique).
              </p>
            </Reveal>
            <Reveal delay={0.1}><CodeBlock label="Vérification de la signature d'un webhook">{WEBHOOK_EXAMPLE}</CodeBlock></Reveal>
          </div>
        </Section>
      </div>

      <Note title="Commencez en mode test" icon={<Terminal size={16} />}>
        Créez une clé <code>kssa_test_…</code> depuis votre espace Développeurs et testez le parcours complet avec des
        transferts simulés avant de passer en production.
      </Note>
    </PublicPage>
  )
}
