import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { pageCount, PAGE_SIZE } from '@/components/Admin/messagerie'
import MeetLinkLine, { meetAddressOf } from '@/components/Space/MeetLinkLine'
import MyEvents from '@/components/Space/MyEvents'
import SummaryPreview, { summaryState } from '@/components/Space/SummaryPreview'

const api = vi.hoisted(() => ({ mine: vi.fn() }))

vi.mock('@/api/eventRegistration.api', async (original) => {
  const real = await original<typeof import('@/api/eventRegistration.api')>()
  return {
    ...real,
    default: {
      mine: api.mine,
      receiptUrl: (code: string) => `https://api.test/receipt/${code}`,
    },
  }
})

const LINK = 'https://meet.google.com/abc-defg-hij'

afterEach(() => {
  cleanup()
})

describe('the Meet link, written out', () => {
  it('keeps only a Google Meet address', () => {
    expect(meetAddressOf(` ${LINK} `)).toBe(LINK)
    expect(meetAddressOf('https://zoom.us/j/123')).toBeNull()
    expect(meetAddressOf('javascript:alert(1)')).toBeNull()
    expect(meetAddressOf('https://meet.google.com.evil.test/abc')).toBeNull()
    expect(meetAddressOf(null)).toBeNull()
  })

  it('shows the address to open and to copy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    render(<MeetLinkLine link={LINK} />)
    expect(
      screen
        .getByRole('link', { name: 'meet.google.com/abc-defg-hij' })
        .getAttribute('href'),
    ).toBe(LINK)
    fireEvent.click(screen.getByRole('button', { name: /copier/i }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(LINK))
    expect(await screen.findByText('Copié')).toBeTruthy()
  })

  it('shows nothing when there is no link, or not a Meet one', () => {
    const { container } = render(<MeetLinkLine link='https://zoom.us/j/1' />)
    expect(container.textContent).toBe('')
  })
})

describe('the compte rendu on the card', () => {
  it('says what to show for each case', () => {
    expect(
      summaryState({ summary: 'Résumé', status: 'completed', side: 'client' }),
    ).toBe('shared')
    expect(
      summaryState({ summary: null, status: 'completed', side: 'client' }),
    ).toBe('waiting')
    // The cabinet is not told it has not shared: it writes it.
    expect(
      summaryState({
        summary: null,
        status: 'completed',
        side: 'professional',
      }),
    ).toBe('none')
    expect(
      summaryState({ summary: '  ', status: 'confirmed', side: 'client' }),
    ).toBe('none')
  })

  it('shows the shared text with a way to read all of it', () => {
    const onOpen = vi.fn()
    render(
      <SummaryPreview
        summary='Points abordés : contrat de bail.'
        status='completed'
        side='client'
        onOpen={onOpen}
      />,
    )
    expect(screen.getByText(/Points abordés/)).toBeTruthy()
    fireEvent.click(
      screen.getByRole('button', { name: /lire le compte rendu/i }),
    )
    expect(onOpen).toHaveBeenCalled()
  })

  it('tells a client the cabinet has not shared one yet', () => {
    render(
      <SummaryPreview
        summary={null}
        status='completed'
        side='client'
        onOpen={vi.fn()}
      />,
    )
    expect(screen.getByText(/ne l’a pas encore partagé/)).toBeTruthy()
  })
})

describe('"Mes événements"', () => {
  const view = (over: Record<string, unknown> = {}) => ({
    id: 'r1',
    trackingCode: 'EVT-ABCD2345',
    status: 'confirmed',
    event: {
      id: 'e1',
      title: 'Juris Meet-up Alger',
      startAt: '2099-12-11T16:00:00.000Z',
      endAt: '2099-12-11T18:00:00.000Z',
    },
    amount: null,
    currency: null,
    paymentState: 'free',
    createdAt: '2026-11-03T10:00:00.000Z',
    confirmedAt: '2026-11-03T10:00:00.000Z',
    meetLink: LINK,
    ...over,
  })

  beforeEach(() => {
    api.mine.mockReset()
  })

  it('lists a registration with its Meet link written out and a way to join', async () => {
    api.mine.mockResolvedValue([view()])
    render(<MyEvents />)
    expect(await screen.findByText('Juris Meet-up Alger')).toBeTruthy()
    expect(screen.getByText('Confirmée')).toBeTruthy()
    expect(screen.getByText('meet.google.com/abc-defg-hij')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /rejoindre/i }).getAttribute('href'),
    ).toBe(LINK)
  })

  it('says the link is coming when a confirmed upcoming event has none yet', async () => {
    api.mine.mockResolvedValue([view({ meetLink: null })])
    render(<MyEvents />)
    expect(
      await screen.findByText(/apparaîtra ici dès qu’il est prêt/),
    ).toBeTruthy()
  })

  it('gives the receipt of a paid registration, by its code', async () => {
    api.mine.mockResolvedValue([
      view({ amount: 50, currency: 'EUR', paymentState: 'paid' }),
    ])
    render(<MyEvents />)
    expect(
      (await screen.findByRole('link', { name: /mon reçu/i })).getAttribute(
        'href',
      ),
    ).toBe('https://api.test/receipt/EVT-ABCD2345')
    expect(screen.getByText(/50 € · payé/)).toBeTruthy()
  })

  it('puts a finished event under "Passés"', async () => {
    api.mine.mockResolvedValue([
      view({
        event: {
          id: 'e2',
          title: 'Atelier terminé',
          startAt: '2020-01-01T10:00:00.000Z',
          endAt: '2020-01-01T12:00:00.000Z',
        },
      }),
    ])
    render(<MyEvents />)
    expect(await screen.findByText('Aucun événement')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /passés/i }))
    expect(await screen.findByText('Atelier terminé')).toBeTruthy()
  })

  it('invites to register when there is nothing', async () => {
    api.mine.mockResolvedValue([])
    render(<MyEvents />)
    expect(await screen.findByText('Aucun événement')).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /voir les événements/i }),
    ).toBeTruthy()
  })

  it('shows the error when the list cannot be read', async () => {
    api.mine.mockRejectedValue(new Error('Impossible de charger.'))
    render(<MyEvents />)
    expect(await screen.findByText('Impossible de charger.')).toBeTruthy()
  })
})

describe('the pages of the admin Messagerie', () => {
  it('counts pages, at least one', () => {
    expect(pageCount(0)).toBe(1)
    expect(pageCount(PAGE_SIZE)).toBe(1)
    expect(pageCount(PAGE_SIZE + 1)).toBe(2)
    expect(pageCount(95, 20)).toBe(5)
    expect(pageCount(-3)).toBe(1)
  })
})
