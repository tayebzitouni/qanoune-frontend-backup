import React, { useState } from 'react'
import { LuChevronDown, LuChevronUp, LuUsers } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { Badge, Button, Notice, Skeletons, Tone } from '@/components/Lv/ui'

import type { ContentItem } from './ContentAdmin'
import useAsync from './useAsync'

/*
 * The registrations of one event, for the team.
 *
 * Who registered (name, e-mail, phone, their account), when, in what state, and how
 * they paid: what JuridiLab's participant list shows, adapted to Qanoune. The team
 * can mark a confirmed person as present, or cancel a registration. A paid
 * registration is confirmed by its payment, not here: cancelling one does not
 * refund it (refunds have their own page).
 */
type Row = {
  id: string
  trackingCode: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'attended'
  attendee: {
    name: string
    email: string | null
    phone: string | null
    accountId: string
  }
  createdAt: string
  cancelReason: string | null
  amount: number | null
  currency: string | null
  payment: {
    status: string
    gateway: string | null
    reference: string | null
    paidAt: string | null
  } | null
}

type Registrations = {
  event: {
    title: string
    capacity: number | null
    isRegistrationOpen: boolean
  }
  summary: {
    total: number
    pending: number
    confirmed: number
    attended: number
    cancelled: number
    full: boolean
  }
  list: Row[]
}

const STATUS: Record<Row['status'], { label: string; tone: Tone }> = {
  pending: { label: 'En attente de paiement', tone: 'warn' },
  confirmed: { label: 'Confirmée', tone: 'success' },
  attended: { label: 'Présent(e)', tone: 'info' },
  cancelled: { label: 'Annulée', tone: 'muted' },
}

const GATEWAYS: Record<string, string> = {
  satim: 'Carte CIB / Edahabia (SATIM)',
  mollie: 'Carte bancaire (Mollie)',
  stripe: 'Carte bancaire',
}

const PAYMENT_STATUS: Record<string, string> = {
  paid: 'Payé',
  pending: 'En attente',
  failed: 'Échoué',
  expired: 'Expiré',
  refunded: 'Remboursé',
}

const dateTime = (iso: string): string =>
  new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Algiers',
  })

const paymentText = (row: Row): string => {
  if (row.amount === null) return 'Gratuit'
  const amount = `${row.amount.toLocaleString('fr-FR')} ${
    row.currency === 'EUR' ? '€' : row.currency ?? ''
  }`
  if (!row.payment) return `${amount} — aucun paiement`
  return `${amount} — ${PAYMENT_STATUS[row.payment.status] ?? row.payment.status}${
    row.payment.gateway
      ? ` (${GATEWAYS[row.payment.gateway] ?? row.payment.gateway})`
      : ''
  }`
}

const EventRegistrations = ({ item }: { item: ContentItem }) => {
  const [open, setOpen] = useState(false)
  const [working, setWorking] = useState('')
  const [notice, setNotice] = useState('')

  const data = useAsync(
    () =>
      AdminAPI.get<Registrations>(`event-registrations/admin/event/${item.id}`),
    [item.id],
    open,
  )

  const total = item.registrations?.total ?? 0

  const change = async (row: Row, status: Row['status']) => {
    if (
      status === 'cancelled' &&
      !window.confirm(
        `Annuler l’inscription de ${row.attendee.name} ? ${
          row.amount !== null
            ? 'Elle n’est pas remboursée automatiquement.'
            : ''
        }`,
      )
    ) {
      return
    }
    setWorking(row.id)
    setNotice('')
    try {
      await AdminAPI.put(`event-registrations/admin/${row.id}/status`, {
        status,
      })
      await data.reload()
    } catch (error) {
      setNotice((error as Error).message || 'Le changement a échoué.')
    } finally {
      setWorking('')
    }
  }

  return (
    <div className='mt-4 border-t border-border pt-4'>
      <Button
        size='sm'
        variant='outline'
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <LuUsers /> Inscriptions ({total})
        {open ? <LuChevronUp /> : <LuChevronDown />}
      </Button>

      {open && (
        <div className='mt-4'>
          {notice && <Notice tone='error'>{notice}</Notice>}
          {data.error && <Notice tone='error'>{data.error}</Notice>}
          {data.loading && !data.data ? (
            <Skeletons count={2} />
          ) : (
            data.data && (
              <>
                <div className='mb-3 flex flex-wrap items-center gap-2 text-xs'>
                  <Badge tone='success'>
                    {data.data.summary.confirmed} confirmée(s)
                  </Badge>
                  <Badge tone='warn'>
                    {data.data.summary.pending} en attente
                  </Badge>
                  <Badge tone='info'>
                    {data.data.summary.attended} présent(s)
                  </Badge>
                  <Badge tone='muted'>
                    {data.data.summary.cancelled} annulée(s)
                  </Badge>
                  {data.data.event.capacity ? (
                    <Badge tone={data.data.summary.full ? 'danger' : 'muted'}>
                      {data.data.summary.confirmed + data.data.summary.attended}{' '}
                      / {data.data.event.capacity} places
                      {data.data.summary.full ? ' — complet' : ''}
                    </Badge>
                  ) : (
                    <Badge tone='muted'>Places illimitées</Badge>
                  )}
                  {!data.data.event.isRegistrationOpen && (
                    <Badge tone='danger'>Inscriptions closes</Badge>
                  )}
                </div>

                {data.data.list.length ? (
                  <ul className='divide-y divide-border rounded-xl border border-border'>
                    {data.data.list.map((row) => (
                      <li key={row.id} className='p-3 text-sm'>
                        <div className='flex flex-wrap items-start justify-between gap-2'>
                          <div className='min-w-0'>
                            <p className='font-medium text-primary-deep'>
                              {row.attendee.name}
                            </p>
                            <p className='break-words text-xs text-muted-foreground'>
                              {[row.attendee.email, row.attendee.phone]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <Badge tone={STATUS[row.status].tone}>
                            {STATUS[row.status].label}
                          </Badge>
                        </div>
                        <p className='mt-1 text-xs text-muted-foreground'>
                          {dateTime(row.createdAt)} · {row.trackingCode} ·{' '}
                          {paymentText(row)}
                        </p>
                        <p className='mt-0.5 break-all text-[0.7rem] text-muted-foreground'>
                          Compte : {row.attendee.accountId}
                        </p>
                        {row.status === 'cancelled' && row.cancelReason && (
                          <p className='mt-1 text-xs text-muted-foreground'>
                            {row.cancelReason}
                          </p>
                        )}
                        {row.status !== 'cancelled' && (
                          <div className='mt-2 flex flex-wrap gap-2'>
                            {row.status === 'confirmed' && (
                              <Button
                                size='sm'
                                variant='outline'
                                disabled={working === row.id}
                                onClick={() => change(row, 'attended')}
                              >
                                Marquer présent(e)
                              </Button>
                            )}
                            {row.status === 'attended' && (
                              <Button
                                size='sm'
                                variant='outline'
                                disabled={working === row.id}
                                onClick={() => change(row, 'confirmed')}
                              >
                                Annuler la présence
                              </Button>
                            )}
                            <Button
                              size='sm'
                              variant='outline'
                              disabled={working === row.id}
                              onClick={() => change(row, 'cancelled')}
                            >
                              Annuler l’inscription
                            </Button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className='text-sm text-muted-foreground'>
                    Personne ne s’est encore inscrit.
                  </p>
                )}
              </>
            )
          )}
        </div>
      )}
    </div>
  )
}

export default EventRegistrations
