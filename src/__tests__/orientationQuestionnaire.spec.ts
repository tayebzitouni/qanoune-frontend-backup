import { describe, expect, it } from 'vitest'

import { Product } from '@/api/models/product'
import {
  DEFAULT_ORIENTATION_QUESTIONS,
  orientationSummary,
  questionsFromProduct,
} from '@/components/Orientation/questionnaire'

describe('E-Orientation questionnaire configuration', () => {
  it('uses admin-managed Question groups and their plan features', () => {
    const product = {
      features: [
        {
          id: 'fr',
          displayName: 'France',
          category: 'Question: Dans quel pays ?',
        },
        {
          id: 'be',
          displayName: 'Belgique',
          category: 'Question: Dans quel pays ?',
        },
        {
          id: 'other-feature',
          displayName: 'Option commerciale',
          category: 'Prestations',
        },
      ],
    } as Product

    expect(questionsFromProduct(product)).toEqual([
      {
        id: 'catalogue-question-dans-quel-pays-',
        label: 'Dans quel pays ?',
        options: [
          { id: 'fr', label: 'France' },
          { id: 'be', label: 'Belgique' },
        ],
      },
    ])
  })

  it('falls back to complete preview questions when the catalogue is empty', () => {
    expect(questionsFromProduct(undefined)).toBe(DEFAULT_ORIENTATION_QUESTIONS)
  })

  it('supports multiple-choice questions configured in the catalogue', () => {
    const product = {
      features: [
        {
          id: 'fr',
          displayName: 'Français',
          category: 'Question multiple: Quelles langues ?',
        },
        {
          id: 'ar',
          displayName: 'Arabe',
          category: 'Question multiple: Quelles langues ?',
        },
      ],
    } as Product
    expect(questionsFromProduct(product)[0].multiple).toBe(true)
  })

  it('builds a concise summary for the real order form', () => {
    const questions = [DEFAULT_ORIENTATION_QUESTIONS[1]]
    const summary = orientationSummary(questions, { pays: 'belgique' })

    expect(summary).toContain('Dans quel pays')
    expect(summary).toContain('Belgique')
    expect(summary.length).toBeLessThanOrEqual(1000)
  })
})
