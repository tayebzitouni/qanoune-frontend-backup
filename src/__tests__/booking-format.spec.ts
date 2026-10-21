import { describe, expect, it } from 'vitest'

import {
  BOOKING_HORIZON_DAYS,
  PRACTICE_ZONE,
  dayStrip,
  formatCountdown,
  formatDay,
  formatDuration,
  formatPrice,
  formatPriceCompact,
  formatTime,
  groupByDay,
  isBookableDay,
  monthGrid,
  practiceDayKey,
  showsDifferentTime,
} from '@/components/Booking/format'

describe('formatPrice', () => {
  it('reads minor units, not whole ones', () => {
    // 300000 centimes is 3 000 DZD. Rendering it as 300 000 would overstate
    // the price by a hundred times.
    expect(formatPrice(300000, 'DZD')).toContain('3')
    expect(formatPrice(300000, 'DZD').replace(/\s/g, '')).toMatch(/3000,00/)
  })

  it('says free rather than showing a zero', () => {
    expect(formatPrice(0, 'DZD')).toBe('Gratuit')
  })

  it('keeps the currency it was given, without converting', () => {
    // The issue is explicit: show the currency actually charged.
    expect(formatPrice(5000, 'EUR')).toContain('€')
    expect(formatPrice(5000, 'DZD')).not.toContain('€')
  })

  it('shows an unfamiliar but well-formed code alongside the amount', () => {
    // Intl renders these rather than refusing them.
    expect(formatPrice(1234, 'XYZ')).toMatch(/12,34/)
    expect(formatPrice(1234, 'XYZ')).toContain('XYZ')
  })

  it('still shows a number when the code is malformed', () => {
    // Intl throws on anything that is not three letters. A price is the last
    // thing that should disappear from the page over a bad configuration.
    expect(formatPrice(1234, 'not-a-currency')).toBe('12.34 not-a-currency')
  })
})

describe('formatDuration', () => {
  it.each([
    [15, '15 min'],
    [45, '45 min'],
    [60, '1 h'],
    [90, '1 h 30'],
    [120, '2 h'],
  ])('%i minutes reads as %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected)
  })
})

describe('times are shown in the practice zone', () => {
  // 08:00 UTC is 09:00 in Algiers, which is UTC+1 all year.
  const slot = '2026-08-05T08:00:00.000Z'

  it('renders an instant in Algiers time by default', () => {
    expect(formatTime(slot)).toBe('09:00')
  })

  it('renders the same instant differently elsewhere', () => {
    expect(formatTime(slot, 'Asia/Dubai')).toBe('12:00')
  })

  it('flags only zones that actually read differently', () => {
    // Europe/Paris is a different zone name but shows the same hour in summer,
    // so cluttering the slot with "10:00 chez vous" would be noise — comparing
    // zone names rather than rendered times would get this wrong.
    expect(showsDifferentTime(slot, 'Europe/Paris')).toBe(true)
    expect(showsDifferentTime(slot, PRACTICE_ZONE)).toBe(false)
    expect(showsDifferentTime(slot, 'Asia/Dubai')).toBe(true)
  })

  it('names the day in French', () => {
    expect(formatDay(slot)).toBe('mercredi 5 août')
  })
})

describe('groupByDay', () => {
  it('groups by the day in Algiers, chronologically', () => {
    const grouped = groupByDay([
      { start: '2026-08-06T08:00:00.000Z' },
      { start: '2026-08-05T08:00:00.000Z' },
      { start: '2026-08-05T09:00:00.000Z' },
    ])

    expect(grouped.map((g) => g.day)).toEqual(['2026-08-05', '2026-08-06'])
    expect(grouped[0].slots).toHaveLength(2)
  })

  it('puts a late-evening slot on the Algiers day, not the UTC one', () => {
    // 23:30 UTC is 00:30 the next morning in Algiers. Grouping on the UTC date
    // would file it under the wrong day and show it above earlier slots.
    const grouped = groupByDay([{ start: '2026-08-05T23:30:00.000Z' }])
    expect(grouped[0].day).toBe('2026-08-06')
  })

  it('handles an empty calendar', () => {
    expect(groupByDay([])).toEqual([])
  })
})

describe('formatCountdown', () => {
  it('counts down in minutes and seconds', () => {
    expect(formatCountdown(15 * 60 * 1000)).toBe('15:00')
    expect(formatCountdown(65 * 1000)).toBe('1:05')
    expect(formatCountdown(9 * 1000)).toBe('0:09')
  })

  it('floors at zero rather than going negative', () => {
    // A tab left open past the hold must not show "-3:41".
    expect(formatCountdown(-1000)).toBe('0:00')
  })
})

describe('the bookable window', () => {
  it('reaches sixty days ahead', () => {
    // Google's own appointment schedules default to sixty days, and both the
    // calendar arrows and the back end are pinned to this same number.
    expect(BOOKING_HORIZON_DAYS).toBe(60)
  })

  it('accepts today and the last day, and refuses either side', () => {
    const now = new Date('2026-08-05T12:00:00Z')
    expect(isBookableDay('2026-08-05', now)).toBe(true)
    expect(isBookableDay('2026-10-04', now)).toBe(true)
    expect(isBookableDay('2026-08-04', now)).toBe(false)
    expect(isBookableDay('2026-10-05', now)).toBe(false)
  })
})

describe('monthGrid', () => {
  it('always returns six weeks, so the grid does not change height', () => {
    // A month starting on a Saturday spills into six rows; one starting on a
    // Sunday needs five. Rendering both as six stops the modal jumping.
    expect(monthGrid(2026, 7)).toHaveLength(6)
    expect(monthGrid(2026, 1)).toHaveLength(6)
    monthGrid(2026, 7).forEach((week) => expect(week).toHaveLength(7))
  })

  it('starts on the Sunday before the first of the month', () => {
    // 1 August 2026 is a Saturday, so the grid opens on 26 July.
    expect(monthGrid(2026, 7)[0][0].key).toBe('2026-07-26')
  })

  it('marks which cells belong to the month', () => {
    const grid = monthGrid(2026, 7)
    expect(grid[0][0].inMonth).toBe(false)
    expect(grid[0][6].key).toBe('2026-08-01')
    expect(grid[0][6].inMonth).toBe(true)
  })

  it('handles a leap February without losing or inventing a day', () => {
    const days = monthGrid(2028, 1)
      .flat()
      .filter((c) => c.inMonth)
    expect(days).toHaveLength(29)
    expect(days[28].key).toBe('2028-02-29')
  })
})

describe('dayStrip', () => {
  it('walks forward day by day', () => {
    expect(dayStrip('2026-08-05', 3)).toEqual([
      '2026-08-05',
      '2026-08-06',
      '2026-08-07',
    ])
  })

  it('crosses a month boundary', () => {
    // Plain-date arithmetic, so 31 August is followed by 1 September rather
    // than by an hour-shifted instant that lands back on the 31st.
    expect(dayStrip('2026-08-31', 2)).toEqual(['2026-08-31', '2026-09-01'])
  })

  it('crosses a year boundary', () => {
    expect(dayStrip('2026-12-31', 2)).toEqual(['2026-12-31', '2027-01-01'])
  })
})

describe('practiceDayKey', () => {
  it('files a late-evening instant under the Algiers day', () => {
    // 23:30 UTC is 00:30 the next morning in Algiers. Using the UTC date here
    // would put the slot on the wrong calendar square.
    expect(practiceDayKey('2026-08-05T23:30:00.000Z')).toBe('2026-08-06')
  })
})

describe('formatPriceCompact', () => {
  it('drops the ",00" of a whole price, for a price beside its twin', () => {
    expect(formatPriceCompact(2900, 'EUR').replace(/\s/g, '')).toBe('29€')
    expect(formatPriceCompact(350000, 'DZD').replace(/\s/g, '')).toBe('3500DZD')
  })

  it('keeps the cents when there are some', () => {
    expect(formatPriceCompact(2950, 'EUR').replace(/\s/g, '')).toBe('29,50€')
  })

  it('still says a free consultation is free', () => {
    expect(formatPriceCompact(0, 'EUR')).toBe('Gratuit')
  })
})
