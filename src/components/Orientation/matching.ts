/**
 * Which cabinets the E-Orientation may show, and in which order.
 *
 * Suits comes first. Inside a plan, the cabinet that shares the most of the
 * visitor's answers comes first. Cabinets that share none of those answers are
 * kept only when nobody matched, so a Suits card is never shown for an
 * unrelated situation while a fitting cabinet exists.
 */

export type OrientationCandidate = {
  plan?: 'access' | 'plus' | 'suits' | null
  speciality?: string | null
  isConfirmed?: boolean
  languages?: string[] | null
  skills?: { displayName?: string | null }[] | null
  addresses?: { country?: string | null; city?: string | null }[] | null
}

export type OrientationMatch<T> = {
  professional: T
  score: number
  reasons: string[]
}

const PLAN_RANK: Record<string, number> = {
  suits: 2,
  plus: 1,
  access: 0,
}

const GENERIC_WORDS = new Set(['droit', 'droits', 'cabinet'])

const fold = (value = '') =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

const mentions = (haystack: string, choice: string): boolean => {
  const normalized = fold(choice)
  if (normalized.length <= 2) return false
  if (haystack.includes(normalized)) return true
  return normalized
    .split(/\s+/)
    .filter((word) => word.length > 4 && !GENERIC_WORDS.has(word))
    .some((word) => haystack.includes(word))
}

export const rankOrientationMatches = <T extends OrientationCandidate>(
  professionals: T[],
  chosen: string[],
  limit = 3,
): OrientationMatch<T>[] => {
  const scored = professionals.map((professional, sourceIndex) => {
    const address = professional.addresses?.[0]
    const haystack = fold(
      [
        professional.speciality,
        address?.country,
        address?.city,
        ...(professional.languages || []),
        ...(professional.skills || []).map((skill) => skill.displayName),
      ].join(' '),
    )
    const reasons = chosen.filter((choice) => mentions(haystack, choice))
    const coverage = chosen.length
      ? Math.round((reasons.length / chosen.length) * 100)
      : 0
    return {
      professional,
      reasons,
      score: Math.min(98, coverage),
      planRank: PLAN_RANK[professional.plan || 'access'] ?? 0,
      sourceIndex,
    }
  })

  const relevant = scored.filter((item) => item.reasons.length > 0)
  const pool = relevant.length ? relevant : scored

  return pool
    .sort(
      (left, right) =>
        right.planRank - left.planRank ||
        right.score - left.score ||
        right.reasons.length - left.reasons.length ||
        left.sourceIndex - right.sourceIndex,
    )
    .slice(0, limit)
    .map(({ professional, score, reasons }) => ({
      professional,
      score,
      reasons,
    }))
}
