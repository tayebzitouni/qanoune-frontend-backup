import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  isMeetLink,
  mailedLabel,
  meetLinkProblem,
  needingMeetLink,
} from '@/components/Admin/eventMeet'
import EventMeetLink, { MeetAlert } from '@/components/Admin/EventMeetLink'

const admin = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }))

vi.mock('@/api/admin.api', () => ({ AdminAPI: admin }))

const LINK = 'https://meet.google.com/abc-defg-hij'

const calm = {
  link: null,
  error: null,
  errorAt: null,
  missing: false,
  attention: false,
}
const failed = {
  ...calm,
  error: 'Google a refusé la création du lien : invalid_grant',
  errorAt: '2026-11-03T10:00:00.000Z',
  attention: true,
}
const ready = { ...calm, link: LINK }

const item = (meet: unknown) => ({
  id: 'e1',
  title: 'Juris Meet-up Annaba',
  meet,
})

const show = (meet: unknown, reload = vi.fn().mockResolvedValue(undefined)) => {
  render(<EventMeetLink item={item(meet) as never} reload={reload} />)
  return reload
}

beforeEach(() => {
  admin.put.mockReset()
  window.confirm = vi.fn().mockReturnValue(true)
})

afterEach(() => {
  cleanup()
})

describe('what a Meet link looks like', () => {
  it('accepts a genuine address and nothing else', () => {
    expect(isMeetLink(` ${LINK} `)).toBe(true)
    expect(isMeetLink('https://meet.google.com/')).toBe(false)
    expect(isMeetLink('http://meet.google.com/abc-defg-hij')).toBe(false)
    expect(isMeetLink('https://zoom.us/j/123')).toBe(false)
    expect(isMeetLink('https://meet.google.com.evil.test/abc-defg-hij')).toBe(
      false,
    )
  })

  it('says what is wrong', () => {
    expect(meetLinkProblem('')).toMatch(/Collez/)
    expect(meetLinkProblem('zoom')).toMatch(/meet\.google\.com/)
    expect(meetLinkProblem(LINK)).toBeNull()
  })

  it('words how many people were mailed', () => {
    expect(mailedLabel(0)).toBe('Lien enregistré.')
    expect(mailedLabel(1)).toBe(
      'Lien enregistré. 1 inscrit a reçu le lien par e-mail.',
    )
    expect(mailedLabel(4)).toBe(
      'Lien enregistré. 4 inscrits ont reçu le lien par e-mail.',
    )
  })

  it('picks the webinars that need a link', () => {
    const items = [
      { id: 'a', title: 'A', meet: failed },
      { id: 'b', title: 'B', meet: ready },
      { id: 'c', title: 'C', meet: null },
      { id: 'd', title: 'D' },
    ]
    expect(needingMeetLink(items).map((entry) => entry.id)).toEqual(['a'])
  })
})

describe('the warning above the list', () => {
  it('names each webinar without a link', () => {
    render(
      <MeetAlert
        items={
          [
            { id: 'a', title: 'Juris Meet-up Annaba', meet: failed },
            { id: 'b', title: 'Atelier', meet: ready },
          ] as never
        }
      />,
    )
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toMatch(/1 webinaire à traiter/)
    expect(alert.textContent).toContain('« Juris Meet-up Annaba »')
    expect(alert.textContent).not.toContain('Atelier')
  })

  it('shows nothing when every link is fine', () => {
    render(
      <MeetAlert
        items={[{ id: 'b', title: 'Atelier', meet: ready }] as never}
      />,
    )
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })
})

describe('the Meet link of one webinar', () => {
  it('shows nothing for something that is not a webinar', () => {
    const { container } = render(
      <EventMeetLink
        item={{ id: 'v', title: 'Vidéo' } as never}
        reload={vi.fn()}
      />,
    )
    expect(container.textContent).toBe('')
  })

  it('warns, with the reason, when Google failed', () => {
    show(failed)
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toMatch(/n’a pas pu être généré/)
    expect(alert.textContent).toContain('invalid_grant')
    expect(screen.getByText('Manquant')).toBeTruthy()
    // The box to paste a link is already open: no extra click.
    expect(
      screen.getByPlaceholderText('https://meet.google.com/abc-defg-hij'),
    ).toBeTruthy()
  })

  it('tells that registered people have no link when some are confirmed', () => {
    show({ ...calm, missing: true, attention: true })
    expect(screen.getByRole('alert').textContent).toMatch(
      /n’ont pas reçu de lien/,
    )
  })

  it('is calm when the link will be made by itself', () => {
    show(calm)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText(/créé automatiquement/)).toBeTruthy()
    expect(
      screen.getByRole('button', { name: /ajouter un lien à la main/i }),
    ).toBeTruthy()
  })

  it('shows the link in use, with a way to change or remove it', () => {
    show(ready)
    expect(screen.getByText('Prêt')).toBeTruthy()
    expect(screen.getByRole('link', { name: LINK }).getAttribute('href')).toBe(
      LINK,
    )
    expect(screen.getByRole('button', { name: 'Modifier' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Retirer' })).toBeTruthy()
  })

  it('sends the pasted link, reloads, and says who was mailed', async () => {
    admin.put.mockResolvedValue({ meet: ready, mailed: 3 })
    const reload = show(failed)
    fireEvent.change(
      screen.getByPlaceholderText('https://meet.google.com/abc-defg-hij'),
      { target: { value: `  ${LINK} ` } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer le lien/i }),
    )

    await waitFor(() =>
      expect(admin.put).toHaveBeenCalledWith('events/meet-link/e1', {
        meetLink: LINK,
      }),
    )
    await waitFor(() => expect(reload).toHaveBeenCalled())
    expect(
      await screen.findByText(
        'Lien enregistré. 3 inscrits ont reçu le lien par e-mail.',
      ),
    ).toBeTruthy()
  })

  it('refuses something that is not a Meet link without calling the server', async () => {
    show(failed)
    fireEvent.change(
      screen.getByPlaceholderText('https://meet.google.com/abc-defg-hij'),
      { target: { value: 'https://zoom.us/j/123456789' } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer le lien/i }),
    )
    expect(await screen.findByText(/doit ressembler à/)).toBeTruthy()
    expect(admin.put).not.toHaveBeenCalled()
  })

  it('shows the server’s refusal', async () => {
    admin.put.mockRejectedValue(new Error('Lien Google Meet invalide.'))
    show(failed)
    fireEvent.change(
      screen.getByPlaceholderText('https://meet.google.com/abc-defg-hij'),
      { target: { value: LINK } },
    )
    fireEvent.click(
      screen.getByRole('button', { name: /enregistrer le lien/i }),
    )
    expect(await screen.findByText('Lien Google Meet invalide.')).toBeTruthy()
  })

  it('asks Google again, and says so when it still fails', async () => {
    admin.put.mockResolvedValue({ meet: failed, mailed: 0 })
    show(failed)
    fireEvent.click(
      screen.getByRole('button', { name: /réessayer avec google/i }),
    )
    await waitFor(() =>
      expect(admin.put).toHaveBeenCalledWith('events/meet-link/e1', {
        generate: true,
      }),
    )
    expect(
      await screen.findByText(/Google n’a toujours pas donné de lien/),
    ).toBeTruthy()
  })

  it('removes the link after confirmation', async () => {
    admin.put.mockResolvedValue({ meet: calm, mailed: 0 })
    const reload = show(ready)
    fireEvent.click(screen.getByRole('button', { name: 'Retirer' }))
    await waitFor(() =>
      expect(admin.put).toHaveBeenCalledWith('events/meet-link/e1', {
        meetLink: null,
      }),
    )
    await waitFor(() => expect(reload).toHaveBeenCalled())
  })

  it('does not remove it when the confirmation is declined', () => {
    window.confirm = vi.fn().mockReturnValue(false)
    show(ready)
    fireEvent.click(screen.getByRole('button', { name: 'Retirer' }))
    expect(admin.put).not.toHaveBeenCalled()
  })
})
