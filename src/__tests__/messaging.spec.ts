import { describe, expect, it } from 'vitest'

import {
  canMessage,
  clientSignupHref,
  messageHref,
} from '@/components/Annuaire/messaging'

describe('which cabinets have the messaging', () => {
  it('is Access Plus and Suits, never Access', () => {
    expect(canMessage('plus')).toBe(true)
    expect(canMessage('suits')).toBe(true)
    expect(canMessage('acces-plus')).toBe(true)
    expect(canMessage('access')).toBe(false)
    expect(canMessage('standard')).toBe(false)
    expect(canMessage(undefined)).toBe(false)
    expect(canMessage(null)).toBe(false)
    expect(canMessage('')).toBe(false)
  })

  it('points to the message page of the cabinet', () => {
    expect(messageHref('abc')).toBe('/message/abc')
  })

  it('sends a signed-out visitor to open an account and come back', () => {
    expect(clientSignupHref('/message/abc')).toBe(
      '/inscription/client?next=%2Fmessage%2Fabc',
    )
  })
})
