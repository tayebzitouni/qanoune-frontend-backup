import { describe, expect, it } from 'vitest'

import { itemFor, mayOpen, navFor } from '@/components/Admin/adminNav'
import {
  addDays,
  addMonths,
  dayKeyOf,
  AgendaItem,
  firstOfMonth,
  matchesPerson,
  mondayOf,
  monthGrid,
  monthStats,
  rangeFor,
  roleHandles,
  timeOf,
} from '@/components/Admin/meetingsView'
import { spaceOf } from '@/components/session/audience'
import { resolveTarget } from '@/server/adminProxy'

describe('the team calendar helpers', () => {
  it('keeps days in Algiers time, whatever the browser zone', () => {
    // 23:30 UTC on the 5th is 00:30 on the 6th in Algiers.
    const instant = Date.parse('2026-11-05T23:30:00Z')
    expect(dayKeyOf(instant)).toBe('2026-11-06')
    expect(timeOf('2026-11-05T23:30:00Z')).toBe('00:30')
    expect(timeOf('2026-11-06T08:00:00Z')).toBe('09:00')
  })

  it('runs weeks Monday to Sunday', () => {
    expect(mondayOf('2026-11-06')).toBe('2026-11-02') // a Friday
    expect(mondayOf('2026-11-08')).toBe('2026-11-02') // the Sunday
    expect(mondayOf('2026-11-02')).toBe('2026-11-02')
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
  })

  it('moves by months across a year end', () => {
    expect(firstOfMonth('2026-11-17')).toBe('2026-11-01')
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-01')
    expect(addMonths('2026-01-31', -1)).toBe('2025-12-01')
  })

  it('draws a month as six full Monday-first weeks', () => {
    const grid = monthGrid('2026-11-17')
    expect(grid).toHaveLength(42)
    expect(grid[0]).toBe('2026-10-26') // 1 Nov 2026 is a Sunday
    expect(grid).toContain('2026-11-30')
    expect(grid[41]).toBe('2026-12-06')
  })

  it('asks the API for a range it accepts (45 days at most)', () => {
    const { from, to } = rangeFor('2026-10-26', 42)
    expect((Date.parse(to) - Date.parse(from)) / 86_400_000).toBe(42)
  })

  it('matches roles to kinds like the back end', () => {
    expect(roleHandles('both', 'suits')).toBe(true)
    expect(roleHandles('suits', 'econsultation')).toBe(false)
    expect(roleHandles('econsultation', 'econsultation')).toBe(true)
  })

  it('sends a team account to its own space and proxies the team routes', () => {
    expect(spaceOf('TEAM')).toBe('/equipe')
    expect(resolveTarget(['team', 'meetings'])).not.toBeNull()
    expect(resolveTarget(['team', 'members'])).not.toBeNull()
  })

  it('resolves the team hours, history and agenda search through the proxy', () => {
    expect(resolveTarget(['team', 'hours'])).not.toBeNull()
    expect(resolveTarget(['team', 'members', 'abc', 'history'])).not.toBeNull()
    expect(resolveTarget(['meetings-agenda', 'search'])).not.toBeNull()
  })

  it('reaches the refund and document routes through the proxy', () => {
    expect(resolveTarget(['refunds', 'my'])).not.toBeNull()
    expect(resolveTarget(['refunds', 'admin', 'stats'])).not.toBeNull()
    expect(
      resolveTarget(['documents', 'consultation', 'a', 'b']),
    ).not.toBeNull()
  })
})

const item = (over: Partial<AgendaItem>): AgendaItem => ({
  kind: 'econsultation',
  id: 'x',
  startAt: '2026-11-10T08:00:00Z',
  endAt: null,
  status: 'confirmed',
  title: 'E-Consultation',
  person: { name: 'Salima Benali', subtitle: null },
  meetLink: null,
  assignedMemberId: null,
  assignedTo: null,
  hasReport: false,
  details: [],
  documents: [],
  consultationTypeId: null,
  professionalAccountId: null,
  link: '',
  ...over,
})

describe('the monthly figures', () => {
  const items = [
    item({ id: '1', assignedTo: { id: 'a', name: 'Alice' } }),
    item({ id: '2', assignedTo: { id: 'a', name: 'Alice' }, kind: 'suits' }),
    item({ id: '3', assignedTo: { id: 'b', name: 'Bilal' } }),
    item({ id: '4' }),
    item({
      id: '5',
      status: 'cancelled',
      assignedTo: { id: 'b', name: 'Bilal' },
    }),
    item({ id: '6', startAt: '2026-12-02T08:00:00Z' }),
  ]

  it('counts the month by kind, apart from cancelled ones', () => {
    const stats = monthStats(items, '2026-11-17')
    expect(stats).toMatchObject({
      total: 4,
      econsultation: 3,
      suits: 1,
      cancelled: 1,
    })
  })

  it('counts per member, most first, with the unassigned apart', () => {
    expect(monthStats(items, '2026-11-01').byMember).toEqual([
      { name: 'Alice', count: 2 },
      { name: 'Bilal', count: 1 },
      { name: 'Non assigné', count: 1 },
    ])
  })

  it('leaves other months out', () => {
    expect(monthStats(items, '2026-12-05').total).toBe(1)
  })

  it('finds a client by the words typed, accents and case ignored', () => {
    const client = item({ person: { name: 'Hélène Ben Ali', subtitle: null } })
    expect(matchesPerson(client, 'helene')).toBe(true)
    expect(matchesPerson(client, 'ben ali')).toBe(true)
    expect(matchesPerson(client, 'ali hélène')).toBe(true)
    expect(matchesPerson(client, 'karim')).toBe(false)
  })
})

describe('which pages a team member may open', () => {
  it('shows an administrator every page, the team pages included', () => {
    const hrefs = navFor('all', '/admin').flatMap((group) =>
      group.items.map((entry) => entry.href),
    )
    expect(hrefs).toContain('/admin/equipe')
    expect(hrefs).toContain('/admin/remboursements')
    expect(hrefs).toContain('/admin/documents')
  })

  it('shows a member only the pages they were given, plus their notifications', () => {
    const hrefs = navFor(['rendez-vous', 'documents'], '/admin').flatMap(
      (group) => group.items.map((entry) => entry.href),
    )
    expect(hrefs.sort()).toEqual(
      ['/admin/documents', '/admin/notifications', '/admin/rendez-vous'].sort(),
    )
  })

  it('never opens the team pages to a member, whatever they were given', () => {
    const all = ['rendez-vous', 'personnes', 'paiements', 'remboursements']
    expect(mayOpen(all, '/admin/equipe')).toBe(false)
    expect(mayOpen(all, '/admin/horaires')).toBe(false)
  })

  it('refuses a page that was not given, even typed in the address bar', () => {
    expect(mayOpen(['rendez-vous'], '/admin/rendez-vous')).toBe(true)
    expect(mayOpen(['rendez-vous'], '/admin/paiements')).toBe(false)
    expect(mayOpen([], '/admin/cabinets/abc')).toBe(false)
    expect(mayOpen(['personnes'], '/admin/cabinets/abc')).toBe(true)
    expect(mayOpen(['personnes'], '/admin/clients/abc')).toBe(true)
  })

  it('finds a page by its longest matching address', () => {
    expect(itemFor('/admin/remboursements')?.module).toBe('remboursements')
    expect(itemFor('/admin')?.module).toBe('apercu')
  })
})
