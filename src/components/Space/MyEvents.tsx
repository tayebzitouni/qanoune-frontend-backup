import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'
import { LuCalendarDays, LuFileText, LuVideo } from 'react-icons/lu'

import EventRegistrationAPI, {
  RegistrationView,
} from '@/api/eventRegistration.api'
import {
  Badge,
  ButtonLink,
  EmptyState,
  Notice,
  Skeletons,
  Tone,
} from '@/components/Lv/ui'

import { frenchDate } from './format'
import MeetLinkLine from './MeetLinkLine'
import { timeOf } from './parts'

/*
 * "Mes événements": the webinars and workshops a person registered for, in their own
 * space (a client's or a cabinet's) — the date, the state of the registration, what
 * was paid, the receipt, and the Google Meet link written out, to open or to copy.
 * The link is the event's one link, shown here once the registration is confirmed.
 */

const STATUS: Record<RegistrationView['status'], [string, Tone]> = {
  pending: ['En attente de paiement', 'warn'],
  confirmed: ['Confirmée', 'success'],
  attended: ['Présent(e)', 'info'],
  cancelled: ['Annulée', 'muted'],
}

const money = (view: RegistrationView): string => {
  if (view.amount === null) return 'Gratuit'
  const unit = view.currency === 'EUR' ? '€' : view.currency ?? ''
  const state = view.paymentState === 'paid' ? 'payé' : 'à payer'
  return `${view.amount.toLocaleString('fr-FR')} ${unit} · ${state}`
}

const isOver = (view: RegistrationView): boolean =>
  new Date(view.event.endAt ?? view.event.startAt).getTime() < Date.now()

export type EventsView = 'coming' | 'past' | 'all'

const MyEvents = () => {
  const [list, setList] = useState<RegistrationView[] | null>(null)
  const [error, setError] = useState('')
  const [view, setView] = useState<EventsView>('coming')

  useEffect(() => {
    let cancelled = false
    EventRegistrationAPI.mine()
      .then((rows) => {
        if (!cancelled) setList(rows)
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(
            cause instanceof Error
              ? cause.message
              : 'Impossible de charger vos événements.',
          )
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const shown = useMemo(() => {
    const rows = list ?? []
    const wanted = rows.filter((row) =>
      view === 'all' ? true : view === 'past' ? isOver(row) : !isOver(row),
    )
    return wanted.sort((a, b) => {
      const gap =
        new Date(a.event.startAt).getTime() -
        new Date(b.event.startAt).getTime()
      return view === 'coming' ? gap : -gap
    })
  }, [list, view])

  if (error) return <Notice tone='error'>{error}</Notice>
  if (!list) return <Skeletons count={3} />

  const counts = {
    coming: list.filter((row) => !isOver(row)).length,
    past: list.filter(isOver).length,
    all: list.length,
  }

  return (
    <>
      <div
        role='tablist'
        className='mb-4 inline-flex gap-1 rounded-full bg-muted p-1'
      >
        {(
          [
            ['coming', 'À venir'],
            ['past', 'Passés'],
            ['all', 'Tous'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type='button'
            role='tab'
            aria-selected={view === key}
            onClick={() => setView(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              view === key
                ? 'bg-card text-primary-deep shadow-sm'
                : 'text-muted-foreground'
            }`}
          >
            {label} <span className='text-xs'>{counts[key]}</span>
          </button>
        ))}
      </div>

      {shown.length ? (
        <div className='space-y-3'>
          {shown.map((row) => (
            <article
              key={row.id}
              className='rounded-2xl border border-border bg-card p-4 shadow-card'
            >
              <div className='flex flex-wrap items-start justify-between gap-3'>
                <div className='min-w-0'>
                  <h3 className='text-sm font-semibold text-primary-deep'>
                    {row.event.title}
                  </h3>
                  <p className='text-sm text-muted-foreground'>
                    {frenchDate(row.event.startAt)} ·{' '}
                    {timeOf(row.event.startAt, 'Africa/Algiers')} (heure
                    d’Alger)
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    Code {row.trackingCode} · {money(row)}
                  </p>
                </div>
                <Badge tone={STATUS[row.status][1]}>
                  {STATUS[row.status][0]}
                </Badge>
              </div>

              <div className='mt-3 space-y-2'>
                {row.meetLink ? (
                  <MeetLinkLine link={row.meetLink} />
                ) : ['confirmed', 'attended'].includes(row.status) &&
                  !isOver(row) ? (
                  <p className='text-xs text-muted-foreground'>
                    Le lien Google Meet vous est envoyé par e-mail et apparaîtra
                    ici dès qu’il est prêt.
                  </p>
                ) : null}

                <div className='flex flex-wrap gap-2'>
                  {row.meetLink && (
                    <ButtonLink href={row.meetLink} external size='sm'>
                      <LuVideo /> Rejoindre
                    </ButtonLink>
                  )}
                  {row.paymentState === 'paid' && row.amount !== null && (
                    <ButtonLink
                      href={EventRegistrationAPI.receiptUrl(row.trackingCode)}
                      external
                      size='sm'
                      variant='outline'
                    >
                      <LuFileText /> Mon reçu
                    </ButtonLink>
                  )}
                  <Link href={`/evenements/${row.event.id}`}>
                    <a className='inline-flex h-8 items-center rounded-full border border-border px-3 text-xs font-medium text-primary-deep'>
                      Voir l’événement
                    </a>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={<LuCalendarDays />} title='Aucun événement'>
          {view === 'past'
            ? 'Vos événements passés apparaîtront ici.'
            : 'Inscrivez-vous à un webinaire ou à un workshop : le lien Google Meet apparaîtra ici.'}
          <div className='mt-4'>
            <ButtonLink href='/lawasis#evenements'>
              Voir les événements
            </ButtonLink>
          </div>
        </EmptyState>
      )}
    </>
  )
}

export default MyEvents
