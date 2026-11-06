import { describe, expect, it } from 'vitest'

import { rankOrientationMatches } from '@/components/Orientation/matching'

const cabinet = (
  id: string,
  plan: 'access' | 'plus' | 'suits',
  speciality: string,
) => ({
  id,
  plan,
  speciality,
  firstName: id,
  lastName: 'Cabinet',
})

describe('rankOrientationMatches', () => {
  it('puts a matching Suits cabinet ahead of a closer Access cabinet', () => {
    const ranked = rankOrientationMatches(
      [
        cabinet('access', 'access', 'avocat droit de la famille'),
        cabinet('suits', 'suits', 'avocat'),
      ],
      ['famille', 'avocat'],
    )

    expect(ranked.map((item) => item.professional.id)).toEqual([
      'suits',
      'access',
    ])
  })

  it('uses the answers to order two cabinets on the same plan', () => {
    const ranked = rankOrientationMatches(
      [
        cabinet('far', 'suits', 'avocat'),
        cabinet('near', 'suits', 'avocat famille'),
      ],
      ['avocat', 'famille'],
    )

    expect(ranked[0].professional.id).toBe('near')
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score)
  })

  it('does not surface an unrelated cabinet while one answer matches', () => {
    const ranked = rankOrientationMatches(
      [
        cabinet('suits', 'suits', 'notaire'),
        cabinet('access', 'access', 'avocat famille'),
      ],
      ['famille'],
    )

    expect(ranked.map((item) => item.professional.id)).toEqual(['access'])
  })
})
