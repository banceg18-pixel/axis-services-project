import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { PenLine, Send } from 'lucide-react'
import { Button, Callout, CodeBlock, CopyField, Field, Input, Tabs, Textarea, tabPanelProps, useToast } from '@/design-system'
import { ApiError } from '@/lib/api'
import { errorMessage } from '../forms'
import {
  formatDateTime,
  requestSignatureChallenge,
  requestTransferChallenge,
  useVerifySignature,
  useVerifyTransfer,
  type SignatureChallenge,
  type TransferChallenge,
  type WalletAddress,
} from '../api'
import { isTronLinkAvailable, signWithTronLink } from './tronLink'

type Method = 'signature' | 'transfer'

/** Preuve de contrôle d'une adresse : signature de message ou micro-transfert (docs/BLOCKCHAIN_DESIGN.md §4). */
export function WalletVerification({ wallet, onVerified }: { wallet: WalletAddress; onVerified?: () => void }) {
  const [method, setMethod] = useState<Method>('signature')

  if (wallet.verification.status === 'verified') {
    return (
      <Callout tone="info" title="Adresse vérifiée">
        Contrôle prouvé le {formatDateTime(wallet.verification.verified_at)}
        {wallet.verification.method === 'micro_transfer' ? ' par transfert de preuve.' : ' par signature.'}
      </Callout>
    )
  }

  return (
    <div className="ks-stack" style={{ gap: 14 }}>
      <p className="ks-small ks-muted" style={{ margin: 0 }}>
        Saisir une adresse ne prouve pas que vous la contrôlez. Choisissez une méthode de vérification ; Kassa ne vous
        demandera jamais votre clé privée ni votre phrase de récupération.
      </p>
      <Tabs
        label="Méthode de vérification"
        idPrefix={`verify-${wallet.id}`}
        value={method}
        onChange={setMethod}
        items={[
          { value: 'signature', label: 'Signature de message' },
          { value: 'transfer', label: 'Transfert de preuve' },
        ]}
      />
      <div {...tabPanelProps(`verify-${wallet.id}`, method)}>
        {method === 'signature' ? (
          <SignatureMethod wallet={wallet} onVerified={onVerified} />
        ) : (
          <TransferMethod wallet={wallet} onVerified={onVerified} />
        )}
      </div>
      <Callout tone="danger" title="Ne saisissez jamais votre phrase secrète">
        12 ou 24 mots = accès à vos fonds. Aucun écran de Kassa ne vous la demandera.
      </Callout>
    </div>
  )
}

function SignatureMethod({ wallet, onVerified }: { wallet: WalletAddress; onVerified?: () => void }) {
  const toast = useToast()
  const [challenge, setChallenge] = useState<SignatureChallenge | null>(null)
  const [signature, setSignature] = useState('')
  const [error, setError] = useState<string | null>(null)
  const verify = useVerifySignature()
  const getChallenge = useMutation({ mutationFn: () => requestSignatureChallenge(wallet.id), onSuccess: setChallenge })
  const [signing, setSigning] = useState(false)

  const submit = async (value: string) => {
    setError(null)
    try {
      await verify.mutateAsync({ id: wallet.id, signature: value.trim() })
      toast.show({ tone: 'success', title: 'Adresse vérifiée', description: wallet.address })
      onVerified?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const signInWallet = async () => {
    if (!challenge) return
    setError(null)
    setSigning(true)
    try {
      const result = await signWithTronLink(challenge.message)
      if (result.address && result.address !== wallet.address) {
        setError(`TronLink utilise l'adresse ${result.address}. Sélectionnez ${wallet.address} dans TronLink puis recommencez.`)
        return
      }
      setSignature(result.signature)
      await submit(result.signature)
    } catch (e) {
      setError(e instanceof Error ? e.message : errorMessage(e))
    } finally {
      setSigning(false)
    }
  }

  if (!challenge) {
    return (
      <div className="ks-stack" style={{ gap: 10 }}>
        <p className="ks-small" style={{ margin: 0 }}>
          Signez un message unique avec le portefeuille qui contrôle cette adresse (TronLink ou portefeuille compatible
          avec la signature de message TRON). Gratuit, aucune transaction n'est envoyée.
        </p>
        {getChallenge.error ? <Callout tone="danger" title="Défi indisponible">{errorMessage(getChallenge.error)}</Callout> : null}
        <div>
          <Button icon={<PenLine size={16} aria-hidden="true" />} onClick={() => getChallenge.mutate()} loading={getChallenge.isPending}>
            Obtenir le message à signer
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="ks-stack" style={{ gap: 12 }}>
      <CodeBlock label="Message à signer">{challenge.message}</CodeBlock>
      <span className="ks-small ks-muted">Valable jusqu'au {formatDateTime(challenge.expires_at)}.</span>
      <CopyField value={challenge.message} copyLabel="Copier le message" />
      {isTronLinkAvailable() ? (
        <Callout tone="info" title="Signer avec TronLink">
          <span>
            La connexion à TronLink sert uniquement à signer ce message. Elle ne donne à Kassa aucun accès à vos fonds et
            ne permet pas de surveiller vos autres paiements.
          </span>
          <div style={{ marginTop: 8 }}>
            <Button size="sm" onClick={signInWallet} loading={signing}>
              Signer avec TronLink
            </Button>
          </div>
        </Callout>
      ) : null}
      {error ? <Callout tone="danger" title="Vérification refusée">{error}</Callout> : null}
      <Field label="Signature" help="Collez la signature hexadécimale (130 caractères, préfixe 0x accepté).">
        <Textarea mono rows={3} value={signature} onChange={(e) => setSignature(e.target.value)} />
      </Field>
      <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
        <Button variant="ghost" onClick={() => getChallenge.mutate()} loading={getChallenge.isPending}>
          Nouveau message
        </Button>
        <Button onClick={() => submit(signature)} loading={verify.isPending} disabled={signature.trim().length === 0}>
          Vérifier la signature
        </Button>
      </div>
    </div>
  )
}

function TransferMethod({ wallet, onVerified }: { wallet: WalletAddress; onVerified?: () => void }) {
  const toast = useToast()
  const [challenge, setChallenge] = useState<TransferChallenge | null>(null)
  const [txHash, setTxHash] = useState('')
  const [error, setError] = useState<string | null>(null)
  const verify = useVerifyTransfer()
  const getChallenge = useMutation({ mutationFn: () => requestTransferChallenge(wallet.id), onSuccess: setChallenge })

  const submit = async () => {
    setError(null)
    try {
      await verify.mutateAsync({ id: wallet.id, tx_hash: txHash.trim() })
      toast.show({ tone: 'success', title: 'Adresse vérifiée', description: wallet.address })
      onVerified?.()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  if (!challenge) {
    const notConfigured = getChallenge.error instanceof ApiError && getChallenge.error.status === 409
    return (
      <div className="ks-stack" style={{ gap: 10 }}>
        <p className="ks-small" style={{ margin: 0 }}>
          Si votre portefeuille ne sait pas signer de message (par exemple Trust Wallet), envoyez depuis cette adresse un
          petit montant exact de TRX vers l'adresse de vérification de Kassa. Ce TRX n'est pas restitué ; comptez aussi les
          frais de réseau.
        </p>
        {getChallenge.error ? (
          <Callout tone={notConfigured ? 'warning' : 'danger'} title={notConfigured ? 'Méthode indisponible' : 'Défi indisponible'}>
            {errorMessage(getChallenge.error)}
          </Callout>
        ) : null}
        <div>
          <Button icon={<Send size={16} aria-hidden="true" />} onClick={() => getChallenge.mutate()} loading={getChallenge.isPending}>
            Obtenir les instructions
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="ks-stack" style={{ gap: 12 }}>
      <Callout tone="warning" title="Envoyez exactement ce montant de TRX, depuis cette adresse">
        Un montant différent, un autre token ou une autre adresse d'envoi ne seront pas reconnus. Valable jusqu'au{' '}
        {formatDateTime(challenge.expires_at)}.
      </Callout>
      <div className="ks-field">
        <span className="ks-label">Montant exact (TRX)</span>
        <CopyField value={challenge.amount_trx} display={`${challenge.amount_trx.replace('.', ',')} TRX`} copyLabel="Copier le montant" />
      </div>
      <div className="ks-field">
        <span className="ks-label">Adresse de vérification Kassa</span>
        <CopyField value={challenge.to_address} copyLabel="Copier l'adresse" />
      </div>
      {error ? <Callout tone="danger" title="Vérification non aboutie">{error}</Callout> : null}
      <Field label="Hash de la transaction" help="Disponible dans votre portefeuille ou sur un explorateur TRON après l'envoi.">
        <Input mono value={txHash} onChange={(e) => setTxHash(e.target.value)} />
      </Field>
      <div className="ks-row" style={{ justifyContent: 'flex-end' }}>
        <Button onClick={submit} loading={verify.isPending} disabled={txHash.trim().length === 0}>
          Vérifier le transfert
        </Button>
      </div>
    </div>
  )
}
