import { describe, expect, it } from 'vitest'

import { joinPhone, splitPhone } from '@/components/Phone/IndicatifPhone'

describe('phone country code', () => {
  it('keeps Algeria in front of a number that has no code yet', () => {
    expect(splitPhone('0551 23 45 67')).toEqual({
      code: '+213',
      local: '0551 23 45 67',
    })
    expect(joinPhone('+213', '0551 23 45 67')).toBe('+213 0551 23 45 67')
  })

  it('reads a code that was already stored, including Morocco', () => {
    expect(splitPhone('+212 661 00 00 00')).toEqual({
      code: '+212',
      local: '661 00 00 00',
    })
    expect(splitPhone('21655123456').code).toBe('+216')
  })

  it('does not treat a short local number as a country code', () => {
    expect(splitPhone('213')).toEqual({ code: '+213', local: '213' })
  })

  it('stores nothing when the number is empty, and keeps the chosen code in the field', () => {
    expect(joinPhone('+212', '   ')).toBe('')
    expect(splitPhone('').code).toBe('+213')
  })
})
