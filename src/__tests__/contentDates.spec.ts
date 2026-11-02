import { describe, expect, it } from 'vitest'

import { fromLocalInput, toLocalInput } from '@/components/Admin/ContentAdmin'

/*
 * The date boxes of the content forms hold a wall-clock time in the admin's own
 * zone. Saving an item used to send that text as it is, which the server reads as
 * UTC: every save moved the dates by the admin's offset from UTC (one hour in
 * Algiers). What goes to the server must be the instant, so that opening an item
 * and saving it leaves its dates where they were.
 */
describe('dates of the content forms', () => {
  it('sends the instant the admin typed, not the text of the box', () => {
    const sent = fromLocalInput('2026-10-22T09:30')
    expect(sent).toBe(new Date(2026, 9, 22, 9, 30).toISOString())
    expect(sent).toMatch(/Z$/)
  })

  it('leaves a date where it was when an item is opened and saved again', () => {
    ;[
      '2021-10-29T23:00:00.000Z',
      '2021-10-22T12:00:00.000Z',
      '2026-03-29T01:30:00.000Z', // around a clock change in Europe
      '2026-10-25T00:30:00.000Z',
    ].forEach((stored) => {
      expect(fromLocalInput(toLocalInput(stored))).toBe(stored)
    })
  })

  it('keeps an empty box empty, and an unreadable one as typed', () => {
    expect(fromLocalInput('')).toBe('')
    expect(fromLocalInput('pas une date')).toBe('pas une date')
    expect(toLocalInput(null)).toBe('')
  })
})
