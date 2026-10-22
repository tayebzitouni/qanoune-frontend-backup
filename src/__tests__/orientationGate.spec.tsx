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

  it('lets the visitor have the conversation before payment', () => {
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

    expect(preview.disabled).toBe(false)
    expect(firstChoice.matches(':disabled')).toBe(true)
    expect(
      screen.queryByRole('link', { name: /Payer 15 €/i }),
    ).toBeNull()
  })
})
