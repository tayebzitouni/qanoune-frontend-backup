import { describe, expect, it } from 'vitest'

import { sectionClosed } from '@/components/EspacePro/cabinetNav'

describe('which pages an Access cabinet may open', () => {
  it('keeps the profile, the plans, the documents, the articles and the help', () => {
    expect(sectionClosed('plan-marhaba', 'home')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'plans')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'documents')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'articles')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'help')).toBe(false)
  })

  it('closes the rest until Plus', () => {
    expect(sectionClosed('plan-marhaba', 'messages')).toBe(true)
    expect(sectionClosed('plan-marhaba', 'agenda')).toBe(true)
    expect(sectionClosed('plan-marhaba', 'certifications')).toBe(true)
    expect(sectionClosed(null, 'statistics')).toBe(true)
  })

  it('opens every page on Plus and on Suits', () => {
    expect(sectionClosed('plan-oustad', 'messages')).toBe(false)
    expect(sectionClosed('plan-oustad', 'certifications')).toBe(false)
    expect(sectionClosed('plan-suits', 'billing')).toBe(false)
  })
})
