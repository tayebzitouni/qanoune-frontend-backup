import React, { useState } from 'react'
import { LuCalendarDays, LuDownload, LuSearch, LuVideo } from 'react-icons/lu'

import {
  AdminAppointment,
  AdminAPI,
  accountName,
  Listing,
} from '@/api/admin.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { useConfirm } from '@/components/Admin/ConfirmDialog'
import { fetchAllPages } from '@/components/Admin/exportAll'
import { statusLabel, statusTone } from '@/components/Admin/labels'
import MeetingsAgenda from '@/components/Admin/MeetingsAgenda'
import { TeamMemberView } from '@/components/Admin/meetingsView'
import useAsync from '@/components/Admin/useAsync'
import {
  Badge,
  Button,
  EmptyState,
  FilterBar,
  Hero,
  INPUT,
  Notice,
  Skeletons,
  TableWrap,
  TBody,
  Td,
  THead,
} from '@/components/Lv/ui'
import ConsultationPanel from '@/components/Space/ConsultationPanel'
import { downloadCsv, frenchNumber, toCsv } from '@/components/Space/csv'
import { frenchDateTime, money } from '@/components/Space/format'

const PAGE_SIZE = 25

const STATUSES: [string, string][] = [
  ['confirmed', 'Confirmé'],
  ['pending_payment', 'En attente de paiement'],
  ['awaiting_slot', 'Créneau à choisir'],
  ['completed', 'Terminé'],
  ['cancelled', 'Annulé'],
  ['expired', 'Expiré'],
  ['refunded', 'Remboursé'],
  ['payment_failed', 'Paiement échoué'],
]

const Page = () => {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const { ask, dialog } = useConfirm()
  const [opened, setOpened] = useState<string | null>(null)
  const [view, setView] = useState<'agenda' | 'liste'>('agenda')
  const team = useAsync(
    () => AdminAPI.get<TeamMemberView[]>('team/members'),
    [],
  )

  const [exporting, setExporting] = useState(false)

  const exportCsv = async () => {
    setExporting(true)
    try {
      const all = await fetchAllPages((nextPage, limit) =>
        AdminAPI.get<Listing<AdminAppointment>>('appointments/admin', {
          limit,
          page: nextPage,
          status: status || undefined,
          search: search.trim(),
        }),
      )
      downloadCsv(
        `rendez-vous-${new Date().toISOString().slice(0, 10)}.csv`,
        toCsv(
          [
            'Date',
            'Cabinet',
            'Client',
            'Statut',
            'Montant',
            'Devise',
            'Lien visio',
          ],
          all.map((appointment) => [
            appointment.startAt ?? 'Créneau à choisir',
            accountName(appointment.professionalAccount, 'Équipe Qanoune'),
            accountName(appointment.clientAccount, ''),
            statusLabel(appointment.status),
            frenchNumber(appointment.priceAmount / 100),
            appointment.currency,
            appointment.meetLink ?? '',
          ]),
        ),
      )
    } finally {
      setExporting(false)
    }
  }

  const { data, loading, error, reload } = useAsync(
    () =>
      AdminAPI.get<Listing<AdminAppointment>>('appointments/admin', {
        limit: PAGE_SIZE,
        page,
        status: status || undefined,
        search: search.trim(),
      }),
    [status, search, page],
  )

  const confirmStatus = (
    appointment: AdminAppointment,
    next: 'completed' | 'cancelled' | 'refunded',
  ) => {
    const who = accountName(appointment.clientAccount, 'le client')
    const when = appointment.startAt
      ? frenchDateTime(appointment.startAt)
      : 'créneau non choisi'
    const copy = {
      completed: {
        title: 'Terminer cette consultation ?',
        message: `La consultation de ${who} (${when}) sera marquée comme terminée.`,
        label: 'Oui, terminer',
        tone: 'primary' as const,
      },
      cancelled: {
        title: 'Annuler ce rendez-vous ?',
        message: (
          <>
            Le rendez-vous de {who} ({when}) sera annulé, son créneau libéré et
            le client prévenu.{' '}
            <strong>Le paiement n’est pas remboursé automatiquement</strong> :
            utilisez « Marquer remboursé » ensuite si le client doit être
            remboursé.
          </>
        ),
        label: 'Oui, annuler le rendez-vous',
        tone: 'danger' as const,
      },
      refunded: {
        title: 'Marquer ce rendez-vous comme remboursé ?',
        message: (
          <>
            Le paiement de {who} sera marqué « remboursé » et une demande de
            remboursement sera enregistrée dans « Remboursements ». Cela
            n’envoie pas d’argent : le virement SATIM ou le remboursement Mollie
            se fait de votre côté.
          </>
        ),
        label: 'Oui, marquer remboursé',
        tone: 'danger' as const,
      },
    }[next]
    ask({
      title: copy.title,
      message: copy.message,
      confirmLabel: copy.label,
      tone: copy.tone,
      run: async () => {
        await AdminAPI.put(`appointments/admin/${appointment.id}/status`, {
          status: next,
        })
        await reload()
      },
    })
  }

  const rows = data?.list ?? []
  const pages = Math.max(Math.ceil((data?.count ?? 0) / PAGE_SIZE), 1)

  return (
    <AdminFrame title='Rendez-vous'>
      <Hero
        title='Rendez-vous'
        subtitle='E-Consultations et rendez-vous Suits au même endroit : lien de visioconférence, demande du client et statut.'
        actions={
          view === 'liste' ? (
            <Button variant='gold' disabled={exporting} onClick={exportCsv}>
              <LuDownload /> {exporting ? 'Export…' : 'Exporter en CSV'}
            </Button>
          ) : undefined
        }
      />

      <div role='tablist' aria-label='Affichage' className='mb-5 flex gap-2'>
        {(
          [
            ['agenda', 'Calendrier'],
            ['liste', 'Liste des E-Consultations'],
          ] as const
        ).map(([value, label]) => (
          <Button
            key={value}
            role='tab'
            aria-selected={view === value}
            size='sm'
            variant={view === value ? 'primary' : 'outline'}
            onClick={() => setView(value)}
          >
            {label}
          </Button>
        ))}
      </div>

      {view === 'agenda' && (
        <MeetingsAgenda
          endpoint='meetings-agenda'
          members={team.data ?? []}
          onOpenConsultation={setOpened}
        />
      )}

      {view === 'liste' && (
        <>
          <FilterBar className='sm:grid-cols-2 sm:max-w-2xl'>
            <label className='relative'>
              <span className='sr-only'>Rechercher</span>
              <LuSearch className='pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
              <input
                className={`${INPUT} pl-9`}
                placeholder='Client, cabinet, sujet…'
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(0)
                }}
              />
            </label>
            <label>
              <span className='sr-only'>Statut</span>
              <select
                className={INPUT}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value)
                  setPage(0)
                }}
              >
                <option value=''>Tous les statuts</option>
                {STATUSES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </FilterBar>

          {error && <Notice tone='error'>{error}</Notice>}

          {loading && !data ? (
            <Skeletons count={6} />
          ) : rows.length ? (
            <>
              <TableWrap>
                <THead
                  columns={[
                    'Date',
                    'Cabinet',
                    'Client',
                    'Type',
                    'Montant',
                    'Statut',
                    'Lien',
                    'Actions',
                  ]}
                />
                <TBody>
                  {rows.map((appointment) => (
                    <tr key={appointment.id} className='hover:bg-muted/40'>
                      <Td className='whitespace-nowrap'>
                        {appointment.startAt
                          ? frenchDateTime(appointment.startAt)
                          : 'Créneau à choisir'}
                      </Td>
                      <Td>
                        {accountName(
                          appointment.professionalAccount,
                          'Équipe Qanoune',
                        )}
                      </Td>
                      <Td>{accountName(appointment.clientAccount, '—')}</Td>
                      <Td>
                        <span className='inline-flex items-center gap-1.5'>
                          <LuVideo className='size-4 text-primary' />
                          Visio
                        </span>
                      </Td>
                      <Td className='whitespace-nowrap'>
                        {money(
                          appointment.priceAmount / 100,
                          appointment.currency,
                        )}
                      </Td>
                      <Td>
                        <Badge tone={statusTone(appointment.status)}>
                          {statusLabel(appointment.status)}
                        </Badge>
                      </Td>
                      <Td>
                        {appointment.meetLink ? (
                          <a
                            href={appointment.meetLink}
                            target='_blank'
                            rel='noreferrer'
                            className='text-primary hover:underline'
                          >
                            Meet
                          </a>
                        ) : (
                          '—'
                        )}
                      </Td>
                      <Td>
                        <div className='flex flex-wrap gap-1.5'>
                          <Button
                            size='sm'
                            variant='outline'
                            onClick={() => setOpened(appointment.id)}
                          >
                            Détails
                          </Button>
                          {appointment.status === 'confirmed' && (
                            <Button
                              size='sm'
                              onClick={() =>
                                confirmStatus(appointment, 'completed')
                              }
                            >
                              Terminer
                            </Button>
                          )}
                          {[
                            'pending_payment',
                            'awaiting_slot',
                            'confirmed',
                          ].includes(appointment.status) && (
                            <Button
                              size='sm'
                              variant='outline'
                              onClick={() =>
                                confirmStatus(appointment, 'cancelled')
                              }
                            >
                              Annuler
                            </Button>
                          )}
                          {['awaiting_slot', 'confirmed', 'completed'].includes(
                            appointment.status,
                          ) && (
                            <Button
                              size='sm'
                              variant='ghost'
                              onClick={() =>
                                confirmStatus(appointment, 'refunded')
                              }
                            >
                              Marquer remboursé
                            </Button>
                          )}
                        </div>
                      </Td>
                    </tr>
                  ))}
                </TBody>
              </TableWrap>

              {pages > 1 && (
                <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
                  <span>
                    Page {page + 1} sur {pages} · {data?.count} rendez-vous
                  </span>
                  <div className='flex gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      disabled={page === 0}
                      onClick={() => setPage(page - 1)}
                    >
                      Précédent
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      disabled={page + 1 >= pages}
                      onClick={() => setPage(page + 1)}
                    >
                      Suivant
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <EmptyState icon={<LuCalendarDays />} title='Aucun rendez-vous'>
              Les réservations apparaîtront ici dès qu’un client en prendra une.
            </EmptyState>
          )}
        </>
      )}

      {dialog}
      {opened && (
        <ConsultationPanel
          appointmentId={opened}
          onClose={() => setOpened(null)}
          onChanged={reload}
        />
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
