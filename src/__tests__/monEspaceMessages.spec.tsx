import { cleanup, render, waitFor } from '@testing-library/react'
import { useRouter } from 'next/router'
import React from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import Page from '@/pages/mon-espace'

/*
 * `?section=messages` used to crash the page with a 500: the hero title map
 * had every section except this one, so `hero.title` read `.title` off
 * `undefined`. This renders each section Mon espace offers and checks the
 * hero actually shows something, so a future section added to the nav but
 * left out of the hero map fails a test instead of the live page.
 *
 * The space renders inside a shadow root (LvRoot); `textContent` is read
 * straight off it rather than through `screen`, whose queries do not cross
 * into the shadow tree, and whose failure output chokes on a bare ShadowRoot.
 */

vi.mock('next/router', () => ({ useRouter: vi.fn() }))
vi.mock('@/components/session/SessionProvider', () => ({
  useSession: () => ({
    session: { firstName: 'Taybe', accountType: 'CLIENT' },
    loading: false,
    signIn: vi.fn(),
    signOut: vi.fn(),
  }),
  signInHref: (next: string) => `/login?next=${encodeURIComponent(next)}`,
}))
vi.mock('@/api/space.api', () => ({
  default: { mine: vi.fn().mockResolvedValue(null) },
}))
vi.mock('@/components/Client/MessagesSection', () => ({
  default: () => <div>Messages stub</div>,
}))

const mockRouter = (section: string) =>
  (useRouter as unknown as ReturnType<typeof vi.fn>).mockReturnValue({
    query: section ? { section } : {},
    pathname: '/mon-espace',
    push: vi.fn(),
    replace: vi.fn(),
  })

const shadowText = (container: HTMLElement): string =>
  container.querySelector('[data-lv-host]')?.shadowRoot?.textContent ?? ''

afterEach(cleanup)

describe('Mon espace', () => {
  const sections = [
    ['', 'Bonjour'],
    ['appointments', 'Mes rendez-vous'],
    ['calendar', 'Mon calendrier'],
    ['events', 'Mes événements'],
    ['payments', 'Paiements'],
    ['messages', 'Messages'],
    ['plans', 'Mon offre'],
    ['notifications', 'Notifications'],
    ['profile', 'Mon profil'],
  ] as const

  it.each(sections)(
    'renders a hero for ?section=%s',
    async (section, title) => {
      mockRouter(section)
      const { container } = render(<Page plans={[]} orientation={null} />)
      await waitFor(() => expect(shadowText(container)).toContain(title))
    },
  )
})
