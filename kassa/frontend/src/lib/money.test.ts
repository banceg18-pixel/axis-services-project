import { describe, expect, it } from 'vitest'
import { formatUsdt } from './money'

describe('formatUsdt', () => {
  it('formate des unités en USDT à 2 décimales', () => {
    expect(formatUsdt('100000000')).toBe('100,00\u00a0USDT')
    expect(formatUsdt('1234560000')).toBe('1\u202f234,56\u00a0USDT')
  })

  it('tronque au centime sans arrondir vers le haut', () => {
    expect(formatUsdt('1999999')).toBe('1,99\u00a0USDT')
  })

  it('affiche le montant exact à envoyer', () => {
    expect(formatUsdt('100004200', { exact: true })).toBe('100,0042\u00a0USDT')
    expect(formatUsdt('100000000', { exact: true })).toBe('100,00\u00a0USDT')
  })

  it('gère les petits montants, les zéros et les négatifs', () => {
    expect(formatUsdt('1', { exact: true })).toBe('0,000001\u00a0USDT')
    expect(formatUsdt('0')).toBe('0,00\u00a0USDT')
    expect(formatUsdt('-2000000')).toBe('-2,00\u00a0USDT')
    expect(formatUsdt('-0')).toBe('0,00\u00a0USDT')
  })

  it('reste exact au-delà de la précision des nombres JavaScript', () => {
    expect(formatUsdt('900719925474099312345678', { withSymbol: false })).toBe(
      '900\u202f719\u202f925\u202f474\u202f099\u202f312,34',
    )
  })

  it('refuse les entrées qui ne sont pas des unités entières', () => {
    expect(() => formatUsdt('1.5')).toThrow()
    expect(() => formatUsdt('')).toThrow()
    expect(() => formatUsdt('abc')).toThrow()
  })
})
