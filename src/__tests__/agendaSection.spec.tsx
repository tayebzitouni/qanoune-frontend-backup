import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { Appointment } from '@/api/models/booking'
import { SuitsApplication } from '@/api/suits.api'
import AgendaSection, {
  suitsHasMeeting,
  suitsIsComing,
  suitsIsPast,
  suitsMatchesSearch,
} from '@/components/EspacePro/AgendaSection'

const futureIso = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
const pastIso = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()

const suits = (over: Partial<SuitsApplication> = {}): SuitsApplication => ({
  id: 'suits-1',
  status: 'requested',
  meetingAt: futureIso,
  meetingLink: 'https://meet.google.com/abc-defg-hij',
  answers: {},
  amount: null,
  currency: null,
  termDays: null,
  payUrl: null,
  createdAt: pastIso,
  ...over,
})

const appointment = (over: Partial<Appointment> = {}): Appointment =>
  ({
    id: 'apt-1',
    status: 'confirmed',
    startAt: futureIso,
    endAt: new Date(Date.now() + 49 * 60 * 60 * 1000).toISOString(),
    timezone: 'Africa/Algiers',
    subject: 'Divorce',
    meetLink: null,
    consultationType: { name: 'E-Consultation' },
    clientAccount: { firstName: 'Karim', lastName: 'Mansouri' },
    ...over,
  }) as Appointment

describe('suits agenda helpers', () => {
  it('counts a booked Suits meeting as coming when the slot is ahead', () => {
    const row = suits()
    expect(suitsHasMeeting(row)).toBe(true)
    expect(suitsIsComing(row)).toBe(true)
    expect(suitsIsPast(row)).toBe(false)
  })

  it('treats a refused Suits request as not coming', () => {
    const row = suits({ status: 'refused' })
    expect(suitsIsComing(row)).toBe(false)
  })

  it('matches a Suits search needle', () => {
    expect(suitsMatchesSearch(suits(), 'suits')).toBe(true)
    expect(suitsMatchesSearch(suits(), 'client inconnu')).toBe(false)
  })
})

describe('the cabinet’s Rendez-vous agenda', () => {
  afterEach(cleanup)

  it('shows the Suits study meeting with Meet link and reminder copy', () => {
    const { container } = render(
      <AgendaSection
        appointments={[]}
        suits={suits()}
        loading={false}
        onOpen={() => undefined}
      />,
    )
    const text = container.textContent ?? ''
    expect(screen.getByTestId('suits-agenda-row')).not.toBeNull()
    expect(text).toContain('Rendez-vous Suits')
    expect(text).toContain('Suits')
    expect(text).toContain('Un rappel vous sera envoyé 24 h et 1 h avant.')
    expect(text).toContain('meet.google.com/abc-defg-hij')
    expect(text).toMatch(/À venir.*1|1.*À venir/)
  })

  it('keeps client consultations and Suits in the same list', () => {
    const { container } = render(
      <AgendaSection
        appointments={[appointment()]}
        suits={suits()}
        loading={false}
        onOpen={() => undefined}
      />,
    )
    const text = container.textContent ?? ''
    expect(text).toContain('Rendez-vous Suits')
    expect(text).toContain('E-Consultation')
    expect(text).toContain('Karim Mansouri')
  })

  it('hides Suits from À venir when the meeting is past', () => {
    render(
      <AgendaSection
        appointments={[]}
        suits={suits({ meetingAt: pastIso, meetingLink: null })}
        loading={false}
        onOpen={() => undefined}
      />,
    )
    expect(screen.queryByTestId('suits-agenda-row')).toBeNull()
    expect(screen.getByText('Aucun rendez-vous')).not.toBeNull()
  })
})
