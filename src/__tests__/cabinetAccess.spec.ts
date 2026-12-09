import { describe, expect, it } from 'vitest'

import { sectionClosed, sectionLabel } from '@/components/EspacePro/cabinetNav'

describe('which pages an Access cabinet may open', () => {
  it('keeps profile, messages, documents, articles and help', () => {
    expect(sectionClosed('plan-marhaba', 'home')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'plans')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'messages')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'documents')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'articles')).toBe(false)
    expect(sectionClosed('plan-marhaba', 'help')).toBe(false)
  })

  it('closes the rest until Plus', () => {
    expect(sectionClosed('plan-marhaba', 'agenda')).toBe(true)
    expect(sectionClosed('plan-marhaba', 'certifications')).toBe(true)
    expect(sectionClosed(null, 'statistics')).toBe(true)
  })

  it('opens every page on Plus and on Suits', () => {
    expect(sectionClosed('plan-oustad', 'messages')).toBe(false)
    expect(sectionClosed('plan-oustad', 'certifications')).toBe(false)
    expect(sectionClosed('plan-suits', 'billing')).toBe(false)
  })

  it('names the closed feature instead of calling it a page', () => {
    expect(sectionLabel('messages')).toBe('Messages')
    expect(sectionLabel('agenda')).toBe('Rendez-vous')
    expect(sectionLabel('statistics')).toBe('Statistiques')
  })
})
