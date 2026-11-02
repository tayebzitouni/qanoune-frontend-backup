import { describe, expect, it } from 'vitest'

import {
  fromLocalInput,
  toLocalInput,
  valueToSend,
} from '@/components/Admin/ContentAdmin'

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

describe('what a field of the content forms sends', () => {
  const field = (type?: 'text' | 'number' | 'datetime-local' | 'url') => ({
    name: 'x',
    label: 'X',
    type,
  })

  it('sends an empty price as 0, which the server reads as free', () => {
    expect(valueToSend(field('number'), '')).toBe('0')
    expect(valueToSend(field('number'), '   ')).toBe('0')
    expect(valueToSend(field('number'), ' 180 ')).toBe('180')
    expect(valueToSend(field('number'), '0')).toBe('0')
  })

  it('sends a date as an instant and leaves a text as typed', () => {
    expect(valueToSend(field('datetime-local'), '2026-10-22T09:30')).toBe(
      new Date(2026, 9, 22, 9, 30).toISOString(),
    )
    expect(valueToSend(field('url'), ' https://exemple.org ')).toBe(
      ' https://exemple.org ',
    )
    expect(valueToSend(field(), 'Atelier en ligne')).toBe('Atelier en ligne')
  })
})
