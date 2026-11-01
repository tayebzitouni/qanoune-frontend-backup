import { Tone } from '@/components/Lv/ui'

import { statusLabel, statusTone } from './labels'
import { suitsStatusLabel, suitsStatusTone } from './suitsView'

/** One meeting of the team, E-Consultation or Suits, as the agenda API returns it. */
export interface AgendaItem {
  kind: 'econsultation' | 'suits'
  id: string
  startAt: string
  endAt: string | null
  status: string
  title: string
  person: { name: string; subtitle: string | null }
  meetLink: string | null
  assignedMemberId: string | null
  assignedTo: { id: string; name: string } | null
  hasReport: boolean
  details: { label: string; value: string }[]
  /** What was sent with it: attachments, a cabinet's papers (admin-proxy paths). */
  documents: { label: string; href: string }[]
  consultationTypeId: string | null
  professionalAccountId: string | null
  link: string
}

export type TeamRole = 'suits' | 'econsultation' | 'both'

export const ROLE_LABELS: Record<TeamRole, string> = {
  suits: 'Suits uniquement',
  econsultation: 'E-Consultation uniquement',
  both: 'Suits et E-Consultation',
}

export interface TeamMemberView {
  id: string
  accountId: string
  name: string
  firstName: string
  lastName: string
  email: string | null
  role: TeamRole
  roleLabel: string
  isActive: boolean
  isAdministrator: boolean
  upcoming: number
  toReassign: number
}

export const roleHandles = (role: string, kind: AgendaItem['kind']): boolean =>
  role === 'both' || role === kind

export const KIND_LABEL = {
  econsultation: 'E-Consultation',
  suits: 'Suits',
} as const

export const toneOf = (item: AgendaItem): Tone =>
  item.kind === 'suits' ? suitsStatusTone(item.status) : statusTone(item.status)

export const labelOf = (item: AgendaItem): string =>
  item.kind === 'suits'
    ? suitsStatusLabel(item.status)
    : statusLabel(item.status)

/** A meeting that no longer takes anyone's time. */
export const isClosed = (item: AgendaItem): boolean =>
  ['cancelled', 'canceled', 'expired', 'refunded', 'refused'].includes(
    item.status,
  )

/*
 * Days are the team's days, in Algiers time (a fixed +01:00 all year), whatever
 * the zone of the browser: a 09:00 meeting must not slip to the day before for
 * someone travelling.
 */
const OFFSET_MS = 3_600_000
const DAY_MS = 86_400_000

export const dayKeyOf = (instant: number): string =>
  new Date(instant + OFFSET_MS).toISOString().slice(0, 10)

export const startOfDay = (key: string): number =>
  Date.parse(`${key}T00:00:00.000Z`) - OFFSET_MS

export const addDays = (key: string, days: number): string =>
  dayKeyOf(startOfDay(key) + days * DAY_MS)

/** Monday of the week the day belongs to. */
export const mondayOf = (key: string): string => {
  const weekday = new Date(startOfDay(key) + OFFSET_MS).getUTCDay()
  return addDays(key, -((weekday + 6) % 7))
}

export const timeOf = (iso: string): string =>
  new Date(Date.parse(iso) + OFFSET_MS).toISOString().slice(11, 16)

export const dayLabel = (key: string, long = false): string =>
  new Date(startOfDay(key) + OFFSET_MS).toLocaleDateString('fr-FR', {
    timeZone: 'UTC',
    weekday: long ? 'long' : 'short',
    day: 'numeric',
    month: long ? 'long' : undefined,
  })

export const monthLabel = (key: string): string =>
  new Date(startOfDay(key) + OFFSET_MS).toLocaleDateString('fr-FR', {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  })

/** First day of the month a day belongs to. */
export const firstOfMonth = (key: string): string => `${key.slice(0, 7)}-01`

export const addMonths = (key: string, months: number): string => {
  const [year, month] = key.split('-').map(Number)
  const total = year * 12 + (month - 1) + months
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(
    2,
    '0',
  )}-01`
}

/** The 6 weeks (42 days) a month grid shows, Monday first. */
export const monthGrid = (key: string): string[] => {
  const start = mondayOf(firstOfMonth(key))
  return Array.from({ length: 42 }, (_, index) => addDays(start, index))
}

/** The range an API call asks for to cover days [first, first + count). */
export const rangeFor = (first: string, count: number) => ({
  from: new Date(startOfDay(first)).toISOString(),
  to: new Date(startOfDay(addDays(first, count))).toISOString(),
})

export interface MonthStats {
  /** Meetings still on the books that month (not cancelled or refused). */
  total: number
  econsultation: number
  suits: number
  cancelled: number
  /** Meetings per member, most first; "Non assigné" for the ones nobody holds. */
  byMember: { name: string; count: number }[]
}

/** What a month holds, counted from the agenda items of that month. */
export const monthStats = (items: AgendaItem[], month: string): MonthStats => {
  const inMonth = items.filter(
    (item) =>
      dayKeyOf(Date.parse(item.startAt)).slice(0, 7) === month.slice(0, 7),
  )
  const open = inMonth.filter((item) => !isClosed(item))
  const perMember = new Map<string, number>()
  open.forEach((item) => {
    const name = item.assignedTo?.name ?? 'Non assigné'
    perMember.set(name, (perMember.get(name) ?? 0) + 1)
  })
  return {
    total: open.length,
    econsultation: open.filter((item) => item.kind === 'econsultation').length,
    suits: open.filter((item) => item.kind === 'suits').length,
    cancelled: inMonth.length - open.length,
    byMember: Array.from(perMember, ([name, count]) => ({ name, count })).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    ),
  }
}

const plain = (text: string): string =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Whether every word typed appears in the client's or cabinet's name (accents ignored). */
export const matchesPerson = (item: AgendaItem, text: string): boolean => {
  const words = plain(text).split(/\s+/).filter(Boolean)
  const name = plain(item.person.name)
  return words.every((word) => name.includes(word))
}
