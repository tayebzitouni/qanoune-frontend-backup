import React from 'react'

import { statusTone } from '@/components/Admin/labels'
import { Badge } from '@/components/Lv/ui'

import { statusLabel } from './format'

/*
 * Small pieces the cabinet and client spaces both use, so a date, a ledger row
 * and a status look the same wherever they appear.
 */

/**
 * The day and month of an appointment, as a small tile. A paid booking that has
 * no slot yet has no date: it reads "À planifier" instead of a made-up day.
 */
export const DateTile = ({ iso }: { iso?: string | null }) =>
  !iso ? (
    <span className='grid size-14 shrink-0 place-items-center rounded-xl bg-gold/20 text-center text-[0.65rem] font-semibold uppercase leading-tight text-gold-foreground'>
      À<br />
      planifier
    </span>
  ) : (
    <time
      dateTime={iso}
      className='grid size-14 shrink-0 place-items-center rounded-xl bg-primary-soft text-center leading-tight text-primary-deep'
    >
      <span className='text-lg font-semibold'>
        {new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit' })}
      </span>
      <span className='text-[0.7rem] uppercase'>
        {new Date(iso).toLocaleDateString('fr-FR', { month: 'short' })}
      </span>
    </time>
  )

export const timeOf = (iso?: string | null): string =>
  iso
    ? new Date(iso).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Créneau à choisir'

export const StatusBadge = ({ status }: { status: string }) => (
  <Badge tone={statusTone(status)}>{statusLabel(status)}</Badge>
)

/** One line of a ledger: what, when, its status, and the amount. */
export const LedgerRow = ({
  title,
  detail,
  status,
  amount,
  actions,
}: {
  title: string
  detail: string
  status: string
  amount: string
  actions?: React.ReactNode
}) => (
  <li className='flex flex-wrap items-center gap-x-4 gap-y-2 py-3'>
    <div className='min-w-0 flex-1'>
      <p className='truncate text-sm font-medium text-primary-deep'>{title}</p>
      <p className='truncate text-xs text-muted-foreground'>{detail}</p>
    </div>
    <StatusBadge status={status} />
    <span className='w-28 text-right text-sm font-semibold text-primary-deep'>
      {amount}
    </span>
    {actions && <div className='flex gap-2'>{actions}</div>}
  </li>
)
