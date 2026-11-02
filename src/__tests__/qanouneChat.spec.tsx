import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { CHAT_LINKS, CHAT_TOPICS } from '@/components/Chatbot/chatContent'
import { openChat } from '@/components/Chatbot/openChat'
import QanouneChat from '@/components/Chatbot/QanouneChat'
import { FAQ_DATA } from '@/components/Section/FaqData'

// Routes that exist as pages in this app.
const REAL_ROUTES = [
  '/annuaire',
  '/reservation',
  '/service',
  '/lawasis',
  '/faq',
  '/guides',
  '/adhesion',
]

describe('Qanoune scripted assistant', () => {
  afterEach(cleanup)

  it('only links to routes that exist', () => {
    const hrefs = [
      ...CHAT_LINKS.map((l) => l.href),
      ...CHAT_TOPICS.map((t) => t.cta.href),
    ]
    hrefs.forEach((href) => expect(REAL_ROUTES).toContain(href))
  })

  it('reuses the FAQ page content instead of duplicating it', () => {
    const qanoune = CHAT_TOPICS.find((t) => t.id === 'qanoune')
    expect(qanoune?.questions.length).toBeGreaterThanOrEqual(FAQ_DATA.length)
    expect(qanoune?.questions[0].a).toBe(FAQ_DATA[0].content)
  })

  it('states the covered countries including Belgium', () => {
    const qanoune = CHAT_TOPICS.find((t) => t.id === 'qanoune')
    const countries = qanoune?.questions.find((q) => /pays/.test(q.q))
    const { container } = render(<>{countries?.a}</>)
    expect(container.textContent).toContain('Belgique')
    expect(container.textContent).toContain('Algérie')
    expect(container.textContent).not.toContain('Mauritanie')
  })

  it('opens from the launcher, answers a question and can be reset', () => {
    render(<QanouneChat />)
    expect(screen.queryByRole('dialog')).toBeNull()
    fireEvent.click(screen.getByLabelText('Ouvrir le chat'))
    expect(screen.getByRole('dialog')).toBeTruthy()

    const first = CHAT_TOPICS[0].questions[0].q
    fireEvent.click(screen.getByText(first, { selector: 'button' }))
    expect(screen.getAllByText(first).length).toBeGreaterThan(1)

    fireEvent.click(screen.getByLabelText('Recommencer'))
    expect(screen.getAllByText(first)).toHaveLength(1)

    fireEvent.click(screen.getByLabelText('Fermer le chat'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('opens from the shared open-chat event', async () => {
    render(<QanouneChat />)
    act(() => openChat())
    expect(await screen.findByRole('dialog')).toBeTruthy()
  })
})
