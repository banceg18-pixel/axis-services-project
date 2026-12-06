// Connexion d'interface à l'extension TronLink, utilisée UNIQUEMENT pour signer un message de vérification.
// Elle ne donne à Kassa aucun pouvoir de dépense : aucune transaction n'est jamais demandée au portefeuille.

interface TronWebLike {
  defaultAddress?: { base58?: string | false }
  trx?: { signMessageV2?: (message: string) => Promise<string> }
}

interface TronWindow {
  tronWeb?: TronWebLike
  tronLink?: { request?: (args: { method: string }) => Promise<unknown>; tronWeb?: TronWebLike }
}

function tronWindow(): TronWindow {
  return window as unknown as TronWindow
}

export function isTronLinkAvailable(): boolean {
  const w = tronWindow()
  return Boolean(w.tronLink ?? w.tronWeb?.trx?.signMessageV2)
}

/** Demande l'accès au compte puis la signature du message ; renvoie la signature hexadécimale. */
export async function signWithTronLink(message: string): Promise<{ signature: string; address: string | null }> {
  const w = tronWindow()
  if (w.tronLink?.request) {
    await w.tronLink.request({ method: 'tron_requestAccounts' })
  }
  const tronWeb = w.tronLink?.tronWeb ?? w.tronWeb
  const sign = tronWeb?.trx?.signMessageV2
  if (!tronWeb || !sign) {
    throw new Error('TronLink n\'est pas disponible ou n\'est pas déverrouillé.')
  }
  const signature = await sign.call(tronWeb.trx, message)
  const address = tronWeb.defaultAddress?.base58 || null
  return { signature, address }
}
