import { cleanup, render } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { SpaceAppointment } from '@/api/space.api'
import { dayKeyIn, groupByDay } from '@/components/Client/calendarModel'
import { DateTile, timeOf } from '@/components/Space/parts'

afterEach(cleanup)

const at = (id: string, startAt: string, timezone: string) =>
  ({
    id,
    status: 'confirmed',
    side: 'client',
    startAt,
    endAt: startAt,
    timezone,
    consultationType: 'Consultation',
    counterpart: 'Cabinet',
  }) as SpaceAppointment

describe('appointment times are read in the zone they are held in', () => {
  it('says the same hour as the e-mail, whatever the browser zone is', () => {
    // 15:00 UTC is 16:00 in Algiers (UTC+1, no daylight saving).
    expect(timeOf('2026-10-31T15:00:00.000Z', 'Africa/Algiers')).toBe('16:00')
    expect(timeOf('2026-07-15T08:00:00.000Z', 'Africa/Algiers')).toBe('09:00')
  })

  it('does not stumble on a zone the browser does not know', () => {
    expect(timeOf('2026-10-31T15:00:00.000Z', 'Mars/Olympus')).toMatch(
      /^\d\d:\d\d$/,
    )
  })

  it('keeps the old wording for a booking with no time yet', () => {
    expect(timeOf(null, 'Africa/Algiers')).toBe('Créneau à choisir')
  })

  it('puts a late-evening slot on its own day, not the browser’s', () => {
    // 23:30 UTC on 31 October is 00:30 on 1 November in Algiers.
    const late = new Date('2026-10-31T23:30:00.000Z')
    expect(dayKeyIn(late, 'Africa/Algiers')).toBe('2026-11-01')
    expect(dayKeyIn(late, 'Pacific/Honolulu')).toBe('2026-10-31')
  })

  it('groups the calendar by the day in the appointment’s zone', () => {
    const groups = groupByDay([
      at('night', '2026-10-31T23:30:00.000Z', 'Africa/Algiers'),
      at('noon', '2026-11-01T11:00:00.000Z', 'Africa/Algiers'),
    ])
    expect(groups.get('2026-11-01')?.map((item) => item.id)).toEqual([
      'night',
      'noon',
    ])
  })

  it('draws the day tile in that zone too', () => {
    const { container } = render(
      <DateTile iso='2026-10-31T23:30:00.000Z' timezone='Africa/Algiers' />,
    )
    expect(container.querySelector('time')?.textContent).toContain('01')
  })
})
