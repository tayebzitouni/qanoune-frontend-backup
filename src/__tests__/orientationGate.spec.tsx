import { cleanup, render, screen } from '@testing-library/react'
import React from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import OrientationQuestionnaire from '@/components/Orientation/OrientationQuestionnaire'
import { DEFAULT_ORIENTATION_QUESTIONS } from '@/components/Orientation/questionnaire'
import { SessionProvider } from '@/components/session/SessionProvider'

describe('E-Orientation payment gate', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ status: 401 }))
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the chatbot preview but disables it until payment', () => {
    const { container } = render(
      <SessionProvider>
        <OrientationQuestionnaire questions={DEFAULT_ORIENTATION_QUESTIONS} />
      </SessionProvider>,
    )

    const preview = container.querySelector(
      '.orientation_locked_preview',
    ) as HTMLFieldSetElement
    const firstChoice = screen.getByRole('radio', {
      name: 'Famille et statut personnel',
    })

    expect(preview.disabled).toBe(true)
    expect(firstChoice.matches(':disabled')).toBe(true)
    const paymentLink = screen.getByRole('link', {
      name: /Payer 15 € \(2 000 DZD\) et commencer/i,
    }) as HTMLAnchorElement
    expect(paymentLink.getAttribute('href')).toContain('plan=e-orientation')
  })
})
