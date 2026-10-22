import React, { useMemo } from 'react'
import { LuDownload, LuMousePointerClick, LuTrendingUp } from 'react-icons/lu'

import { ProfessionalInboxMessage } from '@/api/booking.api'
import { Appointment } from '@/api/models/booking'
import { Card, StatCard } from '@/components/Lv/ui'
import { downloadCsv, toCsv } from '@/components/Space/csv'
import { lastMonths, monthKey } from '@/components/Space/format'

import AreaChart, { ChartPoint } from './AreaChart'

const INACTIVE = ['cancelled', 'expired', 'payment_failed']

/** Counts of dated things per month over the last six, in calendar order. */
const perMonth = (dates: (string | null | undefined)[]): ChartPoint[] => {
  const months = lastMonths(6)
  const counts = new Map(months.map((month) => [month.key, 0]))
  dates.forEach((date) => {
    if (!date) return
    const key = monthKey(date)
    if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1)
  })
  return months.map((month) => ({
    label: month.label,
    value: counts.get(month.key) ?? 0,
  }))
}

const ChartCard = ({
  title,
  series,
  file,
  unit,
}: {
  title: string
  series: ChartPoint[]
  file: string
  unit: string
}) => (
  <Card
    title={title}
    action={
      <button
        type='button'
        aria-label={`Télécharger « ${title} » en CSV`}
        title='Télécharger en CSV'
        onClick={() =>
          downloadCsv(
            file,
            toCsv(
              ['Mois', unit],
              series.map((p) => [p.label, p.value]),
            ),
          )
        }
        className='grid size-9 place-items-center rounded-full bg-[#d9d9d9] text-[#2c1799] hover:bg-[#cfcfcf]'
      >
        <LuDownload className='size-4' />
      </button>
    }
  >
    <p className='mb-3 text-xs text-muted-foreground'>
      Les six derniers mois, d’après votre activité réelle.
    </p>
    <AreaChart points={series} label={title} />
  </Card>
)

/**
 * The statistics page: two curves and the two counters of the design.
 *
 * What is drawn is what the platform really records per month — bookings received
 * and messages received. Profile visits and phone clicks are only kept as running
 * totals (there is no per-day history to plot), so they are shown as the totals
 * they are rather than as a curve invented to look like one.
 */
const StatsSection = ({
  visits,
  phoneClicks,
  appointments,
  messages,
}: {
  visits: number
  phoneClicks: number
  appointments: Appointment[]
  messages: ProfessionalInboxMessage[]
}) => {
  const bookings = useMemo(
    () =>
      perMonth(
        appointments
          .filter((item) => !INACTIVE.includes(item.status))
          .map((item) => item.startAt),
      ),
    [appointments],
  )
  const received = useMemo(
    () => perMonth(messages.map((message) => message.createdAt)),
    [messages],
  )

  return (
    <>
      <div className='grid gap-4 sm:grid-cols-2'>
        <StatCard
          icon={<LuTrendingUp />}
          value={visits}
          label='Visites de votre fiche (total)'
        />
        <StatCard
          icon={<LuMousePointerClick />}
          value={phoneClicks}
          label='Clics sur votre téléphone (total)'
        />
      </div>
      <p className='mt-2 text-xs text-muted-foreground'>
        Ces deux compteurs sont cumulés depuis l’ouverture de votre fiche ; leur
        évolution jour par jour n’est pas encore enregistrée.
      </p>

      <div className='mt-6 space-y-6'>
        <ChartCard
          title='Réservations reçues'
          series={bookings}
          file='reservations-par-mois.csv'
          unit='Réservations'
        />
        <ChartCard
          title='Messages reçus'
          series={received}
          file='messages-par-mois.csv'
          unit='Messages'
        />
      </div>
    </>
  )
}

export default StatsSection
