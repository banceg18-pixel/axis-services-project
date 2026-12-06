import { Link } from 'react-router'
import { motion } from 'motion/react'
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Blocks,
  ChevronRight,
  CircleCheck,
  Clock,
  Code2,
  FileJson,
  FileText,
  Globe,
  KeyRound,
  LayoutDashboard,
  Link2,
  Lock,
  QrCode,
  Receipt,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Terminal,
  Wallet,
  Webhook,
  Zap,
} from 'lucide-react'
import { Logo } from '@/design-system'
import { PlanCards } from '@/features/site/PlanCards'
import { Checks, CtaBand, EmailStart, Eyebrow, FeatureCard, Reveal, SPRING, SectionHead } from '@/features/site/ui'

// Contenu factuel uniquement : aucun chiffre commercial, logo client, témoignage ni certification.
// Les montants des maquettes sont des données d'exemple, affichées en « Mode test ».

const STORY_IMAGE =
  'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1800&q=70'

const CAPABILITIES = [
  { icon: Wallet, label: 'USDT · TRC-20' },
  { icon: Blocks, label: 'TRON Mainnet' },
  { icon: QrCode, label: 'Pages de paiement hébergées' },
  { icon: Code2, label: 'API REST v1' },
  { icon: Webhook, label: 'Webhooks signés' },
  { icon: Terminal, label: 'Mode test' },
  { icon: FileText, label: 'Export CSV' },
  { icon: KeyRound, label: 'Double authentification' },
]

const BARS = [22, 34, 18, 46, 30, 58, 40, 72, 52, 64, 44, 86]

/** Maquette de l'espace commerçant (données d'exemple). */
function DashboardShot() {
  const nav = [
    { icon: LayoutDashboard, label: "Vue d'ensemble", on: true },
    { icon: Link2, label: 'Demandes de paiement' },
    { icon: CircleCheck, label: 'Paiements' },
    { icon: Wallet, label: 'Portefeuilles' },
    { icon: Receipt, label: 'Commissions' },
    { icon: FileText, label: 'Factures' },
    { icon: Code2, label: 'Développeurs' },
    { icon: Settings, label: 'Paramètres' },
  ]
  const tx = [
    { ref: 'CMD-1042', when: 'Aujourd’hui · 14:32', amt: '100,00', s: <span className="ks-dot ks-dot--ok">Confirmé</span> },
    { ref: 'CMD-1041', when: 'Aujourd’hui · 11:05', amt: '45,50', s: <span className="ks-dot ks-dot--info">Détecté</span> },
    { ref: 'CMD-1040', when: 'Hier · 18:47', amt: '250,00', s: <span className="ks-dot ks-dot--wait">En attente</span> },
    { ref: 'CMD-1039', when: 'Hier · 09:12', amt: '79,90', s: <span className="ks-dot ks-dot--ok">Confirmé</span> },
  ]
  return (
    <div className="ks-shot" aria-hidden="true">
      <div className="ks-shot__win">
        <div className="ks-shot__chrome">
          <i />
          <i />
          <i />
          <span>app.kassa — Vue d'ensemble</span>
        </div>
        <div className="ks-shot__app">
          <div className="ks-shot__side">
            <Logo to="/" />
            {nav.map(({ icon: Icon, label, on }) => (
              <span key={label} className={on ? 'ks-shot__nav is-on' : 'ks-shot__nav'}>
                <Icon size={15} />
                {label}
              </span>
            ))}
          </div>
          <div className="ks-shot__main">
            <div className="ks-shot__top">
              Vue d'ensemble
              <span className="ks-dot ks-dot--info">Mode test</span>
            </div>
            <div className="ks-shot__kpis">
              <div className="ks-kpi"><small>Encaissé ce mois</small><b>3 854,40</b><em>USDT · confirmés</em></div>
              <div className="ks-kpi"><small>Paiements confirmés</small><b>42</b><em>sur 45 demandes</em></div>
              <div className="ks-kpi"><small>En attente</small><b>250,00</b><em style={{ color: 'var(--warning)' }}>1 demande</em></div>
              <div className="ks-kpi"><small>Commissions du mois</small><b>77,09</b><em style={{ color: 'var(--ink-soft)' }}>facturées en fin de période</em></div>
            </div>
            <div className="ks-shot__row">
              <div className="ks-panel">
                <div className="ks-panel__title">Volume confirmé <span>12 derniers jours</span></div>
                <div className="ks-bars">
                  {BARS.map((h, i) => (
                    <motion.i
                      key={i}
                      className={i === BARS.length - 1 || i === 7 ? 'is-hi' : undefined}
                      style={{ height: `${h}%` }}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1, transition: { ...SPRING, delay: 0.4 + i * 0.04 } }}
                      viewport={{ once: true }}
                    />
                  ))}
                </div>
              </div>
              <div className="ks-panel">
                <div className="ks-panel__title">Derniers paiements <span>USDT</span></div>
                {tx.map((t) => (
                  <div key={t.ref} className="ks-tx">
                    <span className="ks-tx__ic"><Wallet size={14} /></span>
                    <span>
                      <b>{t.ref}</b>
                      <small>{t.when}</small>
                    </span>
                    <span className="ks-tx__amt">{t.amt}</span>
                    {t.s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function RequestsArt() {
  return (
    <>
      <div className="ks-mini">
        <div className="ks-mini__head">Demandes récentes <span>Tout voir</span></div>
        {[
          ['CMD-1042', 'Commande boutique', '100,00'],
          ['CMD-1041', 'Abonnement annuel', '45,50'],
          ['CMD-1040', 'Facture client', '250,00'],
        ].map(([ref, label, amt]) => (
          <div key={ref} className="ks-tx">
            <span className="ks-tx__ic"><Link2 size={14} /></span>
            <span><b>{ref}</b><small>{label}</small></span>
            <span className="ks-tx__amt">{amt} USDT</span>
            <ChevronRight size={14} color="var(--ink-faint)" />
          </div>
        ))}
      </div>
      <Reveal className="ks-toast" delay={0.3} style={{ left: '4%', bottom: '12%' }}>
        <span className="ks-toast__ic" style={{ background: '#248830' }}><BadgeCheck size={16} /></span>
        <span><b>Paiement confirmé</b><small>CMD-1042 · bloc irréversible</small></span>
      </Reveal>
    </>
  )
}

function VerifyArt() {
  const steps = ['Réseau TRON', 'Contrat USDT officiel', 'Adresse destinataire', 'Montant attendu', 'Bloc irréversible']
  return (
    <div className="ks-mini ks-mini--flat" style={{ maxWidth: 344 }}>
      <div className="ks-mini__head">Vérification du transfert</div>
      {steps.map((s, i) => (
        <Reveal key={s} y={8} delay={0.15 + i * 0.1}>
          <div className="ks-tx">
            <span className="ks-tx__ic" style={{ background: '#eaf6eb', color: 'var(--success)' }}><CircleCheck size={14} /></span>
            <span><b>{s}</b></span>
          </div>
        </Reveal>
      ))}
    </div>
  )
}

function InvoiceArt() {
  return (
    <div className="ks-mini ks-mini--flat" style={{ maxWidth: 420, gap: 14 }}>
      <div className="ks-mini__head">Facture de commissions <span className="ks-dot ks-dot--wait">Émise</span></div>
      {[
        ['Paiements confirmés', '42'],
        ['Base de calcul', '3 854,40 USDT'],
        ['Taux (exemple)', '2 %'],
      ].map(([k, v]) => (
        <div key={k} className="ks-tx" style={{ justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--ink-muted)' }}>{k}</span>
          <span className="ks-tx__amt">{v}</span>
        </div>
      ))}
      <div className="ks-tx" style={{ justifyContent: 'space-between' }}>
        <b>Total dû</b>
        <span className="ks-tx__amt" style={{ fontSize: 16 }}>77,09 USDT</span>
      </div>
    </div>
  )
}

function ApiArt() {
  return (
    <div className="ks-mini ks-mini--flat" style={{ maxWidth: 420, fontFamily: 'var(--font-mono)', fontSize: 12, gap: 6 }}>
      <div className="ks-mini__head" style={{ fontFamily: 'var(--font-sans)' }}>
        Webhook reçu <span className="ks-dot ks-dot--ok">200 OK</span>
      </div>
      <span style={{ color: 'var(--ink-soft)' }}>POST /webhooks/kassa</span>
      <span>Kassa-Signature: t=…,v1=…</span>
      <span style={{ color: 'var(--info)' }}>{'{ "type": "payment.confirmed",'}</span>
      <span style={{ color: 'var(--ink-muted)' }}>{'  "amount": "100", "ref": "CMD-1042" }'}</span>
    </div>
  )
}

function LiveArt() {
  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 520, minHeight: 330 }}>
      <div className="ks-mini ks-mini--flat" style={{ position: 'absolute', left: 0, top: 0, width: 290, background: '#fdfdfe' }}>
        <div className="ks-mini__head">Transferts détectés <span>en direct</span></div>
        {[
          ['CMD-1042', '100,00 USDT reçus sur votre adresse'],
          ['CMD-1043', '18,00 USDT · en attente de confirmation'],
          ['CMD-1044', 'Montant insuffisant signalé'],
        ].map(([r, t]) => (
          <div key={r} className="ks-tx">
            <span className="ks-tx__ic"><Zap size={14} /></span>
            <span><b>{r}</b><small>{t}</small></span>
          </div>
        ))}
      </div>
      <Reveal delay={0.25}>
        <div style={{ position: 'absolute', right: 0, top: 70, width: 260, background: '#f7f7f7', borderRadius: 8, padding: 17, boxShadow: '0 2px 4px rgba(0,0,0,.1)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span style={{ font: '500 12px/14px var(--font-sans)' }}>Notifications</span>
          {[
            ['#248830', BadgeCheck, 'Paiement confirmé'],
            ['#0177cb', Bell, 'Webhook livré'],
            ['#9ea3ff', Clock, 'Demande expirée'],
          ].map(([bg, Icon, t]) => {
            const I = Icon as typeof Bell
            return (
              <div key={t as string} className="ks-tx" style={{ background: '#fff', borderRadius: 8, padding: 8, border: 0 }}>
                <span className="ks-toast__ic" style={{ background: bg as string, width: 26, height: 26 }}><I size={13} /></span>
                <b style={{ fontSize: 12 }}>{t as string}</b>
              </div>
            )
          })}
        </div>
      </Reveal>
    </div>
  )
}

function CustodyArt() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, width: '100%', maxWidth: 420 }}>
      <div className="ks-pill2"><ShoppingBag size={16} /> Votre client</div>
      <ArrowRight size={18} style={{ transform: 'rotate(90deg)', color: 'var(--ink-faint)' }} />
      <div className="ks-mini ks-mini--flat" style={{ maxWidth: 360 }}>
        <div className="ks-mini__head">Votre adresse TRON <span className="ks-dot ks-dot--ok">Vérifiée</span></div>
        <span style={{ font: '400 12px/16px var(--font-mono)', color: 'var(--ink-muted)' }}>TQ7r…9xkP</span>
        <div className="ks-progress"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: 1, transition: { ...SPRING, delay: 0.3 } }} viewport={{ once: true }} style={{ width: '100%' }} /></div>
        <span className="ks-t-small">100 % du paiement arrive ici</span>
      </div>
      <div className="ks-pill2" style={{ color: 'var(--ink-soft)' }}><ShieldCheck size={16} /> Kassa vérifie, sans jamais détenir</div>
    </div>
  )
}

function DevArt() {
  return (
    <pre className="ks-mini ks-mini--flat" style={{ maxWidth: 460, margin: 0, font: '400 12.5px/1.6 var(--font-mono)', whiteSpace: 'pre-wrap', color: 'var(--ink)' }}>
      <span style={{ color: 'var(--ink-soft)' }}># Créer une demande de paiement{'\n'}</span>
      {'curl -X POST …/api/v1/payment-requests \\\n'}
      {'  -H "Authorization: Bearer kssa_test_…" \\\n'}
      {'  -H "Idempotency-Key: CMD-1042" \\\n'}
      {"  -d '{ \"amount\": \"100\" }'"}
    </pre>
  )
}

const DETAILS = [
  {
    eyebrow: 'Temps réel',
    icon: <Zap size={12} />,
    title: 'Chaque transfert détecté, dès qu’il arrive.',
    text: 'Kassa surveille la blockchain TRON et met à jour le statut de vos demandes automatiquement, du transfert détecté jusqu’à la confirmation.',
    points: [
      'Statuts en direct : détecté, confirmé, expiré',
      'Paiements insuffisants ou excédentaires signalés, jamais ignorés',
      'Notifications dans l’espace et par e-mail',
      'Historique exportable en CSV',
    ],
    art: <LiveArt />,
  },
  {
    eyebrow: 'Non custodial',
    icon: <ShieldCheck size={12} />,
    title: 'Vos fonds. Votre adresse. Toujours.',
    text: 'Le client paie directement le portefeuille que vous contrôlez. Kassa ne peut ni dépenser ni bloquer vos USDT.',
    points: [
      'Aucune clé privée ni phrase de récupération demandée',
      'Contrôle de l’adresse prouvé par signature ou micro-transfert',
      'Délai de sécurité après un changement d’adresse principale',
    ],
    art: <CustodyArt />,
  },
  {
    eyebrow: 'Développeurs',
    icon: <Code2 size={12} />,
    title: 'Intégrez les paiements en quelques appels.',
    text: 'Une API REST versionnée, des clés de test et de production séparées, et des webhooks signés à chaque changement de statut.',
    points: [
      'Requêtes idempotentes pour éviter les doublons',
      'Webhooks signés HMAC-SHA256, avec nouvelles tentatives',
      'Mode test avec transferts simulés, clairement identifiés',
    ],
    art: <DevArt />,
  },
]

const METRICS = [
  { value: '0', label: 'USDT détenu par Kassa', hint: 'Les fonds vont directement à votre adresse' },
  { value: '100 %', label: 'du paiement sur votre portefeuille', hint: 'La commission est facturée à part' },
  { value: '1', label: 'réseau pris en charge', hint: 'USDT au format TRC-20, sur TRON' },
  { value: '13', label: 'événements de webhook', hint: 'Paiements et factures' },
]

const TILES = [
  null, Globe, null, FileJson, null, Webhook,
  Terminal, null, Code2, 'brand', ShoppingBag, null,
  null, Bell, null, KeyRound, null, FileText,
  QrCode, null, Lock, null, Receipt, null,
] as const

const STEPS = [
  {
    title: 'Associez votre adresse TRON',
    text: 'Indiquez l’adresse publique qui recevra les paiements, puis prouvez que vous la contrôlez.',
    art: (
      <>
        <span className="ks-orbit" style={{ width: 200, height: 200 }} />
        <span className="ks-orbit" style={{ width: 130, height: 130 }} />
        <span className="ks-tile ks-tile--brand" style={{ width: 64, height: 64, background: '#6af3ff', color: 'var(--ink)', position: 'relative' }}><Wallet size={26} /></span>
        {[[0, -100, ShieldCheck], [100, 0, KeyRound], [0, 100, BadgeCheck], [-100, 0, Lock]].map(([x, y, Icon], i) => {
          const I = Icon as typeof Lock
          return (
            <span key={i} className="ks-icon" style={{ position: 'absolute', transform: `translate(${x}px, ${y}px)`, borderRadius: 99 }}><I size={15} /></span>
          )
        })}
      </>
    ),
  },
  {
    title: 'Créez une demande de paiement',
    text: 'Depuis votre espace ou via l’API, avec un montant en USDT. Kassa génère la page de paiement à partager.',
    art: (
      <div style={{ width: '100%', maxWidth: 300, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <div className="ks-pill2">Nouvelle demande</div>
        <div className="ks-mini ks-mini--flat" style={{ gap: 8 }}>
          {['Montant · 100 USDT', 'Référence · CMD-1042', 'Expiration · 30 min'].map((l) => (
            <div key={l} style={{ height: 30, borderRadius: 6, background: '#f7f7f7', padding: '0 10px', display: 'flex', alignItems: 'center', font: '400 12px/1 var(--font-sans)', color: 'var(--ink-muted)' }}>{l}</div>
          ))}
        </div>
        <span className="ks-sbtn ks-sbtn--dark" style={{ height: 34, fontSize: 13, marginTop: -26, position: 'relative' }}>Créer le lien</span>
      </div>
    ),
  },
  {
    title: 'Recevez les USDT directement',
    text: 'Votre client paie votre adresse. Kassa détecte le transfert, le vérifie sur la blockchain et met à jour le statut.',
    art: (
      <>
        <span className="ks-orbit" style={{ width: 230, height: 230 }} />
        <span className="ks-orbit" style={{ width: 160, height: 160 }} />
        <span className="ks-orbit" style={{ width: 90, height: 90 }} />
        <div className="ks-pill2" style={{ position: 'relative' }}>
          <span className="ks-dot ks-dot--ok">Confirmé</span>
          <b style={{ fontFamily: 'var(--font-num)', fontWeight: 600 }}>100,00 USDT</b>
        </div>
      </>
    ),
  },
]

export function HomePage() {
  return (
    <>
      {/* Héros */}
      <section className="ks-hero2">
        <div className="ks-wrap">
          <div className="ks-hero2__copy">
            <div>
              <Reveal onLoad>
                <h1 className="ks-t-hero">Encaissez des paiements USDT directement sur votre portefeuille</h1>
              </Reveal>
              <Reveal onLoad y={8} delay={0.1}>
                <p className="ks-t-lead">
                  Kassa crée vos demandes de paiement, héberge la page de paiement et vérifie chaque transfert sur la
                  blockchain TRON. Les fonds vont du client à votre adresse, sans passer par Kassa.
                </p>
              </Reveal>
            </div>
            <Reveal onLoad delay={0.2}>
              <EmailStart />
            </Reveal>
          </div>
          <Reveal onLoad delay={0.3} className="ks-hero2__shot">
            <DashboardShot />
          </Reveal>
        </div>
        <div className="ks-hero2__fade" />
      </section>

      {/* Bandeau défilant */}
      <section className="ks-marquee-sec" aria-label="Ce que Kassa prend en charge">
        <div className="ks-wrap">
          <Reveal y={8}>
            <p className="ks-t-small">Tout ce qu’il faut pour encaisser en USDT, sans intermédiaire.</p>
          </Reveal>
        </div>
        <div className="ks-marquee">
          <div className="ks-marquee__track">
            {[...CAPABILITIES, ...CAPABILITIES].map(({ icon: Icon, label }, i) => (
              <span key={i} className="ks-marquee__item" aria-hidden={i >= CAPABILITIES.length || undefined}>
                <Icon size={22} />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Vue d'ensemble des fonctionnalités */}
      <section className="ks-band">
        <div className="ks-wrap">
          <SectionHead
            center
            eyebrow="Tout ce qu’il faut pour encaisser"
            title="Une plateforme. Tout le parcours de paiement."
            lead="Demandes, pages de paiement, vérification blockchain et facturation des commissions, réunies dans un seul espace."
          />
          <div className="ks-fgrid">
            <FeatureCard className="ks-fcard--tall" icon={<Link2 size={16} />} title="Demandes de paiement" art={<RequestsArt />}>
              <p className="ks-t-body">Créez une demande en USDT depuis votre espace ou l’API. Kassa génère une page de paiement prête à partager, avec QR code.</p>
              <Link to="/features" className="ks-more">En savoir plus <ChevronRight size={16} aria-hidden="true" /></Link>
            </FeatureCard>
            <FeatureCard className="ks-fcard--tall" delay={0.1} icon={<ShieldCheck size={16} />} title="Vérification blockchain" art={<VerifyArt />}>
              <p className="ks-t-body">Chaque transfert est vérifié de façon indépendante : réseau, contrat USDT, destinataire et montant, jusqu’au bloc irréversible.</p>
              <Link to="/security" className="ks-more">En savoir plus <ChevronRight size={16} aria-hidden="true" /></Link>
            </FeatureCard>
            <FeatureCard icon={<Receipt size={16} />} title="Commissions et factures" art={<InvoiceArt />}>
              <p className="ks-t-body">Une commission calculée une seule fois par paiement confirmé, regroupée en une facture par période et réglée en USDT.</p>
              <Link to="/pricing" className="ks-more">En savoir plus <ChevronRight size={16} aria-hidden="true" /></Link>
            </FeatureCard>
            <FeatureCard delay={0.1} icon={<Webhook size={16} />} title="API et webhooks" art={<ApiArt />}>
              <p className="ks-t-body">Créez des demandes depuis votre site et recevez une notification signée à chaque changement de statut.</p>
              <Link to="/developers" className="ks-more">En savoir plus <ChevronRight size={16} aria-hidden="true" /></Link>
            </FeatureCard>
          </div>
        </div>
      </section>

      {/* Détails empilés */}
      <section className="ks-band ks-band--soft">
        <div className="ks-wrap">
          <div className="ks-stackcards">
            {DETAILS.map((d, i) => (
              <article key={d.title} className={i % 2 === 1 ? 'ks-scard ks-scard--flip' : 'ks-scard'}>
                <div className="ks-scard__copy">
                  <div>
                    <Reveal y={8}><Eyebrow icon={d.icon}>{d.eyebrow}</Eyebrow></Reveal>
                    <Reveal delay={0.1}><h2 className="ks-t-h3">{d.title}</h2></Reveal>
                    <Reveal delay={0.2}><p className="ks-t-lead">{d.text}</p></Reveal>
                  </div>
                  <Reveal delay={0.3}><Checks items={d.points} /></Reveal>
                </div>
                <div className="ks-scard__art">{d.art}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Chiffres clés */}
      <section className="ks-band ks-band--tight">
        <div className="ks-wrap">
          <div className="ks-metrics">
            {METRICS.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.1} className="ks-metric">
                <p className="ks-t-num">{m.value}</p>
                <div>
                  <p className="ks-metric__label">{m.label}</p>
                  <p className="ks-t-small">{m.hint}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Intégration */}
      <section className="ks-band ks-band--tight">
        <div className="ks-wrap ks-split">
          <div className="ks-head">
            <Reveal y={8}><Eyebrow icon={<Code2 size={12} />}>Intégration</Eyebrow></Reveal>
            <Reveal delay={0.1}><h2 className="ks-t-h2">S’intègre à votre site en quelques appels</h2></Reveal>
            <Reveal delay={0.2}>
              <p className="ks-t-lead">
                Une page de paiement à partager sans une ligne de code, ou l’API pour générer une demande par commande. Les
                webhooks tiennent votre système à jour.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <Link to="/developers" className="ks-sbtn ks-sbtn--dark" style={{ marginTop: 16 }}>Lire la documentation</Link>
            </Reveal>
          </div>
          <div className="ks-tiles" aria-hidden="true">
            {TILES.map((t, i) => (
              <Reveal key={i} y={10} delay={(i % 6) * 0.05}>
                {t === 'brand' ? (
                  <span className="ks-tile ks-tile--brand"><Wallet size={30} /></span>
                ) : t ? (
                  <span className="ks-tile ks-tile--on">{(() => { const I = t; return <I size={26} /> })()}</span>
                ) : (
                  <span className="ks-tile" />
                )}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Sécurité */}
      <section className="ks-band ks-band--tight">
        <div className="ks-wrap">
          <div className="ks-split" style={{ alignItems: 'end' }}>
            <div className="ks-head">
              <Reveal y={8}><Eyebrow>Sécurité</Eyebrow></Reveal>
              <Reveal delay={0.1}><h2 className="ks-t-h2">Conçu pour ne jamais toucher à vos fonds</h2></Reveal>
              <Reveal delay={0.2}>
                <p className="ks-t-lead">Des garanties techniques sur chaque paiement, chaque compte et chaque accès à l’API.</p>
              </Reveal>
            </div>
            <div className="ks-seals" aria-hidden="true">
              {[
                [ShieldCheck, 'Non custodial'],
                [KeyRound, 'Double authentification'],
                [Lock, 'Webhooks signés'],
                [ScrollText, "Journal d'audit"],
              ].map(([Icon, label], i) => {
                const I = Icon as typeof Lock
                return (
                  <Reveal key={label as string} delay={i * 0.08} className="ks-seal">
                    <span><I size={20} />{label as string}</span>
                  </Reveal>
                )
              })}
            </div>
          </div>
          <div className="ks-fgrid ks-fgrid--3" style={{ marginTop: 56 }}>
            <FeatureCard icon={<ShieldCheck size={16} />} title="Vérification indépendante">
              <p className="ks-t-body">Un paiement n’est « confirmé » qu’une fois le bloc devenu irréversible, avec protection contre le rejeu et le double traitement.</p>
            </FeatureCard>
            <FeatureCard delay={0.1} icon={<KeyRound size={16} />} title="Contrôle des accès">
              <p className="ks-t-body">Chaque commerçant ne voit que ses données. Clés API hachées, affichées une seule fois, à permissions limitées et révocables.</p>
            </FeatureCard>
            <FeatureCard delay={0.2} icon={<ScrollText size={16} />} title="Intégrité comptable">
              <p className="ks-t-body">Montants en entiers, opérations dans des transactions SQL et journal d’audit des actions sensibles.</p>
            </FeatureCard>
          </div>
          <Reveal className="ks-head ks-head--center" y={8}>
            <Link to="/security" className="ks-more" style={{ marginTop: 40 }}>Lire notre page sécurité <ChevronRight size={16} aria-hidden="true" /></Link>
          </Reveal>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="ks-band ks-band--tight">
        <div className="ks-wrap">
          <SectionHead
            center
            eyebrow="Comment ça marche"
            title="Opérationnel en trois étapes"
            lead="Sans intermédiaire entre votre client et vous."
          />
          <div className="ks-fgrid ks-fgrid--3">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.1} className="ks-step">
                <span className="ks-step__num">0{i + 1}</span>
                <div className="ks-step__art" aria-hidden="true">{s.art}</div>
                <div className="ks-step__copy">
                  <h3 className="ks-t-h6">{s.title}</h3>
                  <p className="ks-t-body">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Carte illustrée */}
      <section className="ks-band ks-band--tight" style={{ paddingTop: 0 }}>
        <div className="ks-wrap">
          <Reveal className="ks-story" style={{ backgroundImage: `url("${STORY_IMAGE}")` }}>
            <span className="ks-story__tag ks-glass"><ShieldCheck size={16} aria-hidden="true" /> Non custodial</span>
            <div className="ks-story__body">
              <p className="ks-t-h4">Un réseau, une adresse, zéro intermédiaire</p>
              <p className="ks-story__quote">
                Les paiements vont du client directement à votre portefeuille TRON. Kassa détecte et vérifie chaque transfert
                sur la blockchain, sans jamais toucher à vos fonds.
              </p>
              <Link to="/solutions" className="ks-glass" style={{ alignSelf: 'flex-start' }}>
                Voir les solutions <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Tarification */}
      <section className="ks-band ks-band--grey">
        <div className="ks-wrap">
          <SectionHead
            center
            eyebrow="Tarification"
            title="Vous recevez tout. Kassa facture à part."
            lead="Une commission sur chaque paiement confirmé, regroupée en une facture périodique. Aucun prélèvement sur les transferts de vos clients."
          />
          <PlanCards />
        </div>
      </section>

      <CtaBand />
    </>
  )
}
