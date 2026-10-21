import React from 'react'
import {
  LuCalendarCheck,
  LuCalendarClock,
  LuCheck,
  LuFlag,
  LuHourglass,
  LuSparkles,
} from 'react-icons/lu'

import { AccountSpace, SpaceAppointment } from '@/api/space.api'
import { slotHref } from '@/components/Client/AppointmentsSection'
import { Badge, ButtonLink, Card, Progress, cx } from '@/components/Lv/ui'
import { frenchDate, frenchDateTime } from '@/components/Space/format'

/**
 * Which bookings spend a credit.
 *
 * The same rule the back end applies (SpaceService.allowanceFor): a consultation
 * with the Qanoune team, confirmed, done, or paid and waiting for its slot, made
 * since the subscription began. Mirrored here only to LIST what was spent; the
 * counts shown come from the server's own `allowance`, so a drift between the two
 * can mislabel a row but never misstate the balance.
 */
const SPENDING = ['confirmed', 'completed', 'awaiting_slot']

const DAY_MS = 24 * 60 * 60 * 1000

const whenOf = (appointment: SpaceAppointment): number =>
  new Date(appointment.startAt ?? appointment.createdAt).getTime()

type NodeProps = {
  state: 'done' | 'next' | 'todo' | 'end'
  title: React.ReactNode
  meta?: React.ReactNode
  badge?: React.ReactNode
  action?: React.ReactNode
  last?: boolean
  icon?: React.ReactNode
}

const NODE_STYLE: Record<NodeProps['state'], string> = {
  done: 'bg-primary text-primary-foreground',
  next: 'bg-gold text-gold-foreground',
  todo: 'border-2 border-dashed border-primary/40 bg-card text-primary/60',
  end: 'bg-primary-deep text-primary-foreground',
}

const Node = ({ state, title, meta, badge, action, last, icon }: NodeProps) => (
  <li className='relative flex gap-4 pb-6 last:pb-0'>
    {!last && (
      <span
        aria-hidden='true'
        className={cx(
          'absolute left-[15px] top-9 -bottom-0 w-px',
          state === 'todo'
            ? 'border-l border-dashed border-primary/30'
            : 'bg-primary/30',
        )}
      />
    )}
    <span
      aria-hidden='true'
      className={cx(
        'relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-sm',
        NODE_STYLE[state],
      )}
    >
      {icon ?? <LuCheck />}
    </span>
    <div className='min-w-0 flex-1 pt-0.5'>
      <div className='flex flex-wrap items-center gap-2'>
        <p className='text-sm font-semibold text-primary-deep'>{title}</p>
        {badge}
      </div>
      {meta && <p className='mt-0.5 text-sm text-muted-foreground'>{meta}</p>}
      {action && <div className='mt-2'>{action}</div>}
    </div>
  </li>
)

/**
 * What the client has consumed and what is left, as a timeline.
 *
 * From the day the subscription began to the day it ends: one node per credit
 * spent (with its date and where it stands), then what remains, then the end of
 * the period. Reads the signed-in person's own space, the same reading the admin
 * dashboard has of them.
 */
const ConsumptionTimeline = ({ space }: { space: AccountSpace }) => {
  const { allowance, subscription } = space

  if (!subscription || !allowance.total) {
    return (
      <Card title='Ma consommation'>
        <p className='text-sm text-muted-foreground'>
          {subscription
            ? 'Votre formule n’inclut pas de consultations : les consultations se règlent à l’unité.'
            : 'Activez l’abonnement Qanoune Perso pour disposer de 10 e-consultations sur un an et suivre ici votre consommation.'}
        </p>
        <ButtonLink
          className='mt-4'
          variant='outline'
          href='/reservation?offer=subscription'
        >
          Découvrir l’abonnement
        </ButtonLink>
      </Card>
    )
  }

  const since = subscription.startAt
    ? new Date(subscription.startAt).getTime()
    : 0
  const spent = space.appointments
    .filter(
      (item) =>
        item.side === 'client' &&
        item.team !== false &&
        SPENDING.includes(item.status) &&
        whenOf(item) >= since,
    )
    .sort((left, right) => whenOf(left) - whenOf(right))

  const now = Date.now()
  const start = subscription.startAt
    ? new Date(subscription.startAt).getTime()
    : null
  const end = subscription.expireAt
    ? new Date(subscription.expireAt).getTime()
    : null
  const elapsed =
    start !== null && end !== null && end > start
      ? Math.min(
          100,
          Math.max(0, Math.round(((now - start) / (end - start)) * 100)),
        )
      : null
  const daysLeft =
    end !== null ? Math.max(0, Math.ceil((end - now) / DAY_MS)) : null
  const usedPercent = Math.min(
    100,
    Math.round((allowance.used / allowance.total) * 100),
  )

  return (
    <Card title='Ma consommation'>
      <div className='grid gap-6 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]'>
        <div>
          <p className='text-4xl font-semibold text-primary-deep'>
            {allowance.remaining}
            <span className='ml-1 text-base font-normal text-muted-foreground'>
              restante{allowance.remaining > 1 ? 's' : ''} sur {allowance.total}
            </span>
          </p>
          <Progress
            className='mt-4'
            value={usedPercent}
            label='Consultations utilisées'
          />
          <p className='mt-2 text-sm text-muted-foreground'>
            {allowance.used} utilisée{allowance.used > 1 ? 's' : ''} ·{' '}
            {allowance.remaining} disponible
            {allowance.remaining > 1 ? 's' : ''}
          </p>

          {elapsed !== null && (
            <>
              <p className='mt-5 text-xs font-medium uppercase tracking-wide text-muted-foreground'>
                Temps écoulé de la période
              </p>
              <Progress
                className='mt-2'
                value={elapsed}
                label='Période écoulée'
              />
              <p className='mt-2 text-sm text-muted-foreground'>
                {elapsed}% de la période
                {daysLeft !== null
                  ? ` · ${daysLeft} jour${daysLeft > 1 ? 's' : ''} restant${daysLeft > 1 ? 's' : ''}`
                  : ''}
              </p>
            </>
          )}
        </div>

        <ol className='min-w-0'>
          <Node
            state='done'
            icon={<LuSparkles />}
            title={subscription.planDisplayName || 'Abonnement'}
            meta={
              subscription.startAt
                ? `Début le ${frenchDate(subscription.startAt)}`
                : 'Abonnement actif'
            }
          />

          {spent.map((item, index) => {
            const needsSlot = item.status === 'awaiting_slot'
            return (
              <Node
                key={item.id}
                state={needsSlot ? 'next' : 'done'}
                icon={needsSlot ? <LuCalendarClock /> : <LuCalendarCheck />}
                title={`Consultation ${index + 1}`}
                meta={
                  needsSlot
                    ? 'Réglée — créneau à choisir'
                    : `${frenchDateTime(item.startAt)}${
                        item.consultationType
                          ? ` · ${item.consultationType}`
                          : ''
                      }`
                }
                badge={
                  <Badge
                    tone={
                      item.status === 'completed'
                        ? 'success'
                        : needsSlot
                          ? 'warn'
                          : 'info'
                    }
                  >
                    {item.status === 'completed'
                      ? 'Terminée'
                      : needsSlot
                        ? 'À planifier'
                        : 'Planifiée'}
                  </Badge>
                }
                action={
                  slotHref(item) ? (
                    <ButtonLink size='sm' href={slotHref(item) as string}>
                      Choisir mon créneau
                    </ButtonLink>
                  ) : undefined
                }
              />
            )
          })}

          {allowance.remaining > 0 && (
            <Node
              state='todo'
              icon={<LuHourglass />}
              title={`${allowance.remaining} consultation${allowance.remaining > 1 ? 's' : ''} restante${allowance.remaining > 1 ? 's' : ''}`}
              meta={
                <span className='flex flex-wrap gap-1' aria-hidden='true'>
                  {Array.from({ length: allowance.remaining }, (_, index) => (
                    <span
                      // eslint-disable-next-line react/no-array-index-key
                      key={index}
                      className='size-2.5 rounded-full border border-primary/50'
                    />
                  ))}
                </span>
              }
              action={
                <ButtonLink
                  size='sm'
                  variant='outline'
                  href='/reservation?offer=subscription'
                >
                  Réserver une consultation
                </ButtonLink>
              }
            />
          )}

          <Node
            last
            state='end'
            icon={<LuFlag />}
            title='Fin de la période'
            meta={
              subscription.expireAt
                ? frenchDate(subscription.expireAt)
                : 'Sans échéance'
            }
          />
        </ol>
      </div>
    </Card>
  )
}

export default ConsumptionTimeline
