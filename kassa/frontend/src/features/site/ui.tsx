import { useId, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { AnimatePresence, motion, type Transition } from 'motion/react'
import { Check, Minus, Plus } from 'lucide-react'
import { cx } from '@/design-system/cx'

/** Ressort des animations d'apparition du template (Framer : stiffness 250, damping 40, mass 1). */
// eslint-disable-next-line react-refresh/only-export-components -- constante d'animation partagée.
export const SPRING: Transition = { type: 'spring', stiffness: 250, damping: 40, mass: 1 }

/** Apparition en fondu + glissement vertical, au chargement (`onLoad`) ou à l'entrée dans l'écran. */
export function Reveal({
  children,
  y = 22,
  delay = 0,
  onLoad = false,
  className,
  style,
  as = 'div',
}: {
  children: ReactNode
  y?: number
  delay?: number
  onLoad?: boolean
  className?: string
  style?: CSSProperties
  as?: 'div' | 'li' | 'section'
}) {
  const Tag = motion[as]
  const target = { opacity: 1, y: 0, transition: { ...SPRING, delay } }
  return (
    <Tag
      className={className}
      style={style}
      initial={{ opacity: 0.001, y }}
      {...(onLoad ? { animate: target } : { whileInView: target, viewport: { once: true, amount: 0.2 } })}
    >
      {children}
    </Tag>
  )
}

/** Titre révélé mot à mot (en-têtes des pages produit du template). Les mots `muted` sont grisés. */
export function WordReveal({ text, muted = [], className, as = 'h1' }: { text: string; muted?: string[]; className?: string; as?: 'h1' | 'h2' }) {
  const Tag = motion[as]
  const words = text.split(' ')
  return (
    <Tag className={className} aria-label={text} initial="hidden" animate="shown" transition={{ staggerChildren: 0.06 }}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          aria-hidden="true"
          className={cx(muted.includes(word) && 'ks-muted-word')}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
          variants={{ hidden: { opacity: 0.001, y: 12, filter: 'blur(6px)' }, shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: SPRING } }}
        >
          {word}
          {i < words.length - 1 ? ' ' : ''}
        </motion.span>
      ))}
    </Tag>
  )
}

export function Eyebrow({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <p className="ks-eyebrow">
      {icon ? <span className="ks-eyebrow__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </p>
  )
}

/** En-tête de section : sur-titre, titre (h2 48 px), chapeau. */
export function SectionHead({
  eyebrow,
  title,
  lead,
  center = false,
  level = 2,
}: {
  eyebrow?: ReactNode
  title: ReactNode
  lead?: ReactNode
  center?: boolean
  level?: 1 | 2
}) {
  const Title = level === 1 ? 'h1' : 'h2'
  return (
    <div className={cx('ks-head', center && 'ks-head--center')}>
      {eyebrow ? <Reveal y={8}><Eyebrow>{eyebrow}</Eyebrow></Reveal> : null}
      <Reveal delay={0.1}>
        <Title className={level === 1 ? 'ks-t-hero' : 'ks-t-h2'}>{title}</Title>
      </Reveal>
      {lead ? (
        <Reveal delay={0.2}>
          <p className="ks-t-lead">{lead}</p>
        </Reveal>
      ) : null}
    </div>
  )
}

/** En-tête des pages internes : dégradé blanc → cyan pâle, titre révélé mot à mot. */
export function PageHero({
  eyebrow,
  title,
  muted,
  lead,
  actions,
  center = false,
}: {
  eyebrow?: string
  title: string
  muted?: string[]
  lead?: ReactNode
  actions?: ReactNode
  center?: boolean
}) {
  return (
    <header className={cx('ks-phero', center && 'ks-phero--center')}>
      <div className="ks-wrap">
        <div className="ks-head">
          {eyebrow ? <Reveal y={8} onLoad><Eyebrow>{eyebrow}</Eyebrow></Reveal> : null}
          <WordReveal text={title} muted={muted} className="ks-t-hero" />
          {lead ? (
            <Reveal onLoad delay={0.3}>
              <p className="ks-t-lead">{lead}</p>
            </Reveal>
          ) : null}
          {actions ? (
            <Reveal onLoad delay={0.4}>
              <div className="ks-phero__actions">{actions}</div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </header>
  )
}

/** Gabarit des pages internes : en-tête puis contenu dans le conteneur du site. */
export function PublicPage({
  eyebrow,
  title,
  muted,
  lead,
  actions,
  legal = false,
  children,
}: {
  eyebrow?: string
  title: string
  muted?: string[]
  lead?: string
  actions?: ReactNode
  legal?: boolean
  children: ReactNode
}) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} muted={muted} lead={lead} actions={actions} />
      <div className="ks-band ks-band--tight">
        <div className="ks-wrap">
          <div className={legal ? 'ks-legal' : undefined} style={legal ? undefined : { display: 'flex', flexDirection: 'column', gap: 96 }}>
            {children}
          </div>
        </div>
      </div>
      <CtaBand />
    </>
  )
}

/** Section d'une page interne : titre h3 (36 px) et description. */
export function Section({ title, description, eyebrow, children }: { title: string; description?: string; eyebrow?: string; children: ReactNode }) {
  return (
    <section>
      <div className="ks-head" style={{ gap: 12 }}>
        {eyebrow ? <Reveal y={8}><Eyebrow>{eyebrow}</Eyebrow></Reveal> : null}
        <Reveal delay={0.1}><h2 className="ks-t-h3">{title}</h2></Reveal>
        {description ? <Reveal delay={0.2}><p className="ks-t-body">{description}</p></Reveal> : null}
      </div>
      {children}
    </section>
  )
}

/** Carte grise du template : pictogramme, titre, texte, puis contenu libre. */
export function FeatureCard({
  icon,
  title,
  children,
  art,
  className,
  delay = 0,
  iconTone,
}: {
  icon: ReactNode
  title: string
  children?: ReactNode
  art?: ReactNode
  className?: string
  delay?: number
  iconTone?: 'dark' | 'cyan' | 'violet' | 'teal'
}) {
  return (
    <Reveal delay={delay} className={cx('ks-fcard', className)}>
      <div className="ks-fcard__top">
        <div className="ks-fcard__title">
          <span className={cx('ks-icon', iconTone && `ks-icon--${iconTone}`)} aria-hidden="true">{icon}</span>
          <h3 className="ks-t-h6">{title}</h3>
        </div>
        {children}
      </div>
      {art ? <div className="ks-fcard__art">{art}</div> : null}
    </Reveal>
  )
}

export function Checks({ items }: { items: ReactNode[] }) {
  return (
    <ul className="ks-checks">
      {items.map((item, i) => (
        <li key={i}>
          <Check size={16} strokeWidth={2} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Encadré d'information (cyan pâle) ou d'avertissement (ambre pâle). */
export function Note({ title, children, tone = 'info', icon }: { title: string; children: ReactNode; tone?: 'info' | 'warn'; icon?: ReactNode }) {
  return (
    <Reveal className={cx('ks-note', tone === 'warn' && 'ks-note--warn')}>
      {icon ? <span className="ks-icon" aria-hidden="true">{icon}</span> : null}
      <div>
        <b>{title}</b>
        <p>{children}</p>
      </div>
    </Reveal>
  )
}

/** Bandeau systématique en tête des documents juridiques : versions à faire valider. */
export function DraftBanner() {
  return (
    <Note tone="warn" title="Version préliminaire — à faire valider">
      Ce document est une version de travail. Il devra être revu et validé juridiquement avant toute mise en production
      commerciale de Kassa. Il ne constitue pas un conseil juridique et peut être modifié.
    </Note>
  )
}

/** Questions/réponses en accordéon (une ligne par question, « + » qui pivote, hauteur animée). */
export function Faq({ items }: { items: Array<{ q: string; a: ReactNode }> }) {
  const [open, setOpen] = useState<number | null>(0)
  const id = useId()
  return (
    <div className="ks-faqs">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q} className="ks-faq2" data-open={isOpen || undefined}>
            <h3 style={{ margin: 0 }}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                {item.q}
                {isOpen ? <Minus size={22} strokeWidth={1.5} aria-hidden="true" /> : <Plus size={22} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={`${id}-${i}`}
                  className="ks-faq2__a"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1, transition: SPRING }}
                  exit={{ height: 0, opacity: 0, transition: { duration: 0.2 } }}
                >
                  <div>{item.a}</div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}

/** Champ e-mail + bouton : ouvre l'inscription avec l'adresse pré-remplie. */
export function EmailStart({ cta = 'Créer un compte', note = 'Mode test inclus · Aucune clé privée demandée' }: { cta?: string; note?: string }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const id = useId()
  function submit(e: FormEvent) {
    e.preventDefault()
    const value = email.trim()
    navigate(value ? `/register?email=${encodeURIComponent(value)}` : '/register')
  }
  return (
    <div className="ks-start">
      <form onSubmit={submit}>
        <label htmlFor={id} className="ks-sr-only">Adresse e-mail</label>
        <input id={id} type="email" placeholder="Votre adresse e-mail" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="ks-sbtn ks-sbtn--dark ks-sbtn--lg">{cta}</button>
      </form>
      {note ? <p className="ks-start__note">{note}</p> : null}
    </div>
  )
}

/** Bandeau final cyan, présent en bas de chaque page du site. */
export function CtaBand() {
  return (
    <section className="ks-band ks-band--tight">
      <div className="ks-wrap">
        <Reveal className="ks-cta">
          <div className="ks-head ks-head--center">
            <h2 className="ks-t-h2">Encaissez vos premiers paiements USDT dès aujourd'hui</h2>
            <p className="ks-t-lead">
              Associez votre adresse TRON, créez une demande de paiement et testez tout le parcours en mode test avant de
              passer en production.
            </p>
          </div>
          <EmailStart />
        </Reveal>
      </div>
    </section>
  )
}
