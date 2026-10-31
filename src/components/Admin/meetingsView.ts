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
