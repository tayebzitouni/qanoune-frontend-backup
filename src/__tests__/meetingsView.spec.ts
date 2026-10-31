import { describe, expect, it } from 'vitest'

import {
  addDays,
  addMonths,
  dayKeyOf,
  firstOfMonth,
  mondayOf,
  monthGrid,
  rangeFor,
  roleHandles,
  timeOf,
} from '@/components/Admin/meetingsView'
import { spaceOf } from '@/components/session/audience'
import { resolveTarget } from '@/server/adminProxy'

describe('the team calendar helpers', () => {
  it('keeps days in Algiers time, whatever the browser zone', () => {
    // 23:30 UTC on the 5th is 00:30 on the 6th in Algiers.
    const instant = Date.parse('2026-11-05T23:30:00Z')
    expect(dayKeyOf(instant)).toBe('2026-11-06')
    expect(timeOf('2026-11-05T23:30:00Z')).toBe('00:30')
    expect(timeOf('2026-11-06T08:00:00Z')).toBe('09:00')
  })

  it('runs weeks Monday to Sunday', () => {
    expect(mondayOf('2026-11-06')).toBe('2026-11-02') // a Friday
    expect(mondayOf('2026-11-08')).toBe('2026-11-02') // the Sunday
    expect(mondayOf('2026-11-02')).toBe('2026-11-02')
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
  })

  it('moves by months across a year end', () => {
    expect(firstOfMonth('2026-11-17')).toBe('2026-11-01')
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-31', -1)).toBe('2025-12-01')
  })

  it('draws a month as six full Monday-first weeks', () => {
    const grid = monthGrid('2026-11-17')
    expect(grid).toHaveLength(42)
    expect(grid[0]).toBe('2026-10-26') // 1 Nov 2026 is a Sunday
    expect(grid).toContain('2026-11-30')
    expect(grid[41]).toBe('2026-12-06')
  })

  it('asks the API for a range it accepts (45 days at most)', () => {
    const { from, to } = rangeFor('2026-10-26', 42)
    expect((Date.parse(to) - Date.parse(from)) / 86_400_000).toBe(42)
  })

  it('matches roles to kinds like the back end', () => {
    expect(roleHandles('both', 'suits')).toBe(true)
    expect(roleHandles('suits', 'econsultation')).toBe(false)
    expect(roleHandles('econsultation', 'econsultation')).toBe(true)
  })

  it('sends a team account to its own space and proxies the team routes', () => {
    expect(spaceOf('TEAM')).toBe('/equipe')
    expect(resolveTarget(['team', 'meetings'])).not.toBeNull()
    expect(resolveTarget(['team', 'members'])).not.toBeNull()
  })
})
