import React, { useMemo, useState } from 'react'
import { LuMail, LuPhone, LuUsers } from 'react-icons/lu'

import { Appointment } from '@/api/models/booking'
import SpaceAPI, { ClientSummary } from '@/api/space.api'
import useAsync from '@/components/Admin/useAsync'
import {
  Avatar,
  Button,
  ButtonLink,
  EmptyState,
  INPUT,
  Notice,
  SearchField,
  SidePanel,
  Skeletons,
} from '@/components/Lv/ui'
import { frenchDate, moneyTotals } from '@/components/Space/format'
import { DateTile, StatusBadge, timeOf } from '@/components/Space/parts'

type Sort = 'recent' | 'name' | 'consultations'

const SORTS: [Sort, string][] = [
  ['recent', 'Activité récente'],
  ['name', 'Nom (A–Z)'],
  ['consultations', 'Nombre de consultations'],
]

type Props = {
  appointments: Appointment[]
  onOpenConsultation: (appointmentId: string) => void
}

/**
 * The people this cabinet has consulted. There is no separate client table: a
 * client is whoever booked and paid, so the list is built from the cabinet's own
 * appointments and always agrees with its agenda and its payments.
 */
const ClientsSection = ({ appointments, onOpenConsultation }: Props) => {
  const clients = useAsync(() => SpaceAPI.clients(), [])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<Sort>('recent')
  const [opened, setOpened] = useState<ClientSummary | null>(null)

  const rows = useMemo(() => {
    const needle = search.trim().toLowerCase()
    const list = (clients.data ?? []).filter(
      (client) =>
        !needle ||
        `${client.name} ${client.email ?? ''} ${client.phone ?? ''} ${client.location ?? ''}`
          .toLowerCase()
          .includes(needle),
    )
    if (sort === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    }
    if (sort === 'consultations') {
      return [...list].sort((a, b) => b.consultations - a.consultations)
    }
    return list
  }, [clients.data, search, sort])

  const history = opened
    ? appointments
        .filter((item) => item.clientAccount?.id === opened.id)
        .sort(
          (left, right) =>
            new Date(right.startAt).getTime() -
            new Date(left.startAt).getTime(),
        )
    : []

  return (
    <>
      {clients.error && <Notice tone='error'>{clients.error}</Notice>}

      <div className='mb-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_240px]'>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder='Nom, e-mail, téléphone ou ville'
        />
        <label>
          <span className='sr-only'>Trier</span>
          <select
            className={INPUT}
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
          >
            {SORTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {clients.loading && !clients.data ? (
        <Skeletons count={4} />
      ) : rows.length ? (
        <div className='grid gap-4 md:grid-cols-2'>
          {rows.map((client) => (
            <article
              key={client.id}
              className='rounded-2xl border border-border bg-card p-5 shadow-card'
            >
              <div className='flex items-center gap-3'>
                <Avatar name={client.name} />
                <div className='min-w-0'>
                  <h3 className='truncate text-sm font-semibold text-primary-deep'>
                    {client.name}
                  </h3>
                  <p className='truncate text-xs text-muted-foreground'>
                    {client.location || 'Localisation non renseignée'}
                  </p>
                </div>
              </div>

              <dl className='mt-4 grid grid-cols-3 gap-2 text-center'>
                <div className='rounded-xl bg-primary-soft p-2'>
                  <dd className='text-base font-semibold text-primary-deep'>
                    {client.consultations}
                  </dd>
                  <dt className='text-[0.7rem] text-muted-foreground'>
                    consultations
                  </dt>
                </div>
                <div className='rounded-xl bg-primary-soft p-2'>
                  <dd className='text-base font-semibold text-primary-deep'>
                    {client.upcoming}
                  </dd>
                  <dt className='text-[0.7rem] text-muted-foreground'>
                    à venir
                  </dt>
                </div>
                <div className='rounded-xl bg-primary-soft p-2'>
                  <dd className='truncate text-base font-semibold text-primary-deep'>
                    {moneyTotals(client.paid)}
                  </dd>
                  <dt className='text-[0.7rem] text-muted-foreground'>réglé</dt>
                </div>
              </dl>

              <p className='mt-3 text-xs text-muted-foreground'>
                {client.nextConsultationAt
                  ? `Prochain rendez-vous le ${frenchDate(client.nextConsultationAt)}`
                  : client.lastConsultationAt
                    ? `Dernière consultation le ${frenchDate(client.lastConsultationAt)}`
                    : 'Aucune consultation tenue'}
              </p>

              <div className='mt-4 flex flex-wrap gap-2'>
                <Button size='sm' onClick={() => setOpened(client)}>
                  Consultations
                </Button>
                {client.email && (
                  <ButtonLink
                    size='sm'
                    variant='outline'
                    href={`mailto:${client.email}`}
                  >
                    <LuMail /> E-mail
                  </ButtonLink>
                )}
                {client.phone && (
                  <ButtonLink
                    size='sm'
                    variant='outline'
                    href={`tel:${client.phone}`}
                  >
                    <LuPhone /> Appeler
                  </ButtonLink>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon={<LuUsers />} title='Aucun client'>
          {search
            ? 'Aucun client ne correspond à cette recherche.'
            : 'Vos clients apparaîtront ici dès leur première consultation confirmée.'}
        </EmptyState>
      )}

      {opened && (
        <SidePanel
          title={opened.name}
          subtitle={
            [opened.email, opened.phone].filter(Boolean).join(' · ') ||
            'Coordonnées non renseignées'
          }
          onClose={() => setOpened(null)}
        >
          {history.length ? (
            <ul className='space-y-3'>
              {history.map((appointment) => (
                <li key={appointment.id}>
                  <button
                    type='button'
                    onClick={() => {
                      setOpened(null)
                      onOpenConsultation(appointment.id)
                    }}
                    className='flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-3 text-left shadow-card transition-colors hover:bg-primary-soft'
                  >
                    <DateTile
                      iso={appointment.startAt}
                      timezone={appointment.timezone}
                    />
                    <span className='min-w-0 flex-1'>
                      <span className='block truncate text-sm font-semibold text-primary-deep'>
                        {appointment.consultationType?.name || 'Consultation'}
                      </span>
                      <span className='block truncate text-xs text-muted-foreground'>
                        {timeOf(appointment.startAt, appointment.timezone)}
                        {appointment.subject ? ` · ${appointment.subject}` : ''}
                      </span>
                    </span>
                    <StatusBadge status={appointment.status} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className='text-sm text-muted-foreground'>
              Aucune consultation dans votre agenda.
            </p>
          )}
        </SidePanel>
      )}
    </>
  )
}

export default ClientsSection
