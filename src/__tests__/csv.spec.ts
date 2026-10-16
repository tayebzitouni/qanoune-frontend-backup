import { describe, expect, it } from 'vitest'

import { csvCell, frenchNumber, toCsv } from '@/components/Space/csv'

describe('csv', () => {
  it('quotes every cell and doubles a quote inside one', () => {
    expect(csvCell('Me "Karim"; avocat')).toBe('"Me ""Karim""; avocat"')
    expect(csvCell(null)).toBe('""')
    expect(csvCell(12)).toBe('"12"')
  })

  it('separates cells with semicolons and rows with CRLF, behind a byte-order mark', () => {
    const csv = toCsv(['Nom', 'Montant'], [['Amel', '12,5']])
    expect(csv.charCodeAt(0)).toBe(0xfeff)
    expect(csv.slice(1)).toBe('"Nom";"Montant"\r\n"Amel";"12,5"')
  })

  it('writes decimals the French way', () => {
    expect(frenchNumber(12.5)).toBe('12,5')
    expect(frenchNumber(40)).toBe('40')
  })
})
