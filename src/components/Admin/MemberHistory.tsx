import React from 'react'
import { LuFileText, LuVideo } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import {
  Badge,
  ButtonLink,
  EmptyState,
  Notice,
  SidePanel,
  Skeletons,
} from '@/components/Lv/ui'

import {
  AgendaItem,
  dayKeyOf,
  dayLabel,
  KIND_LABEL,
  labelOf,
  TeamMemberView,
  timeOf,
  toneOf,
} from './meetingsView'
import useAsync from './useAsync'

interface History {
  member: TeamMemberView
  items: AgendaItem[]
  totals: {
    total: number
    upcoming: number
    econsultation: number
    suits: number
    cancelled: number
  }
}

const Total = ({ label, value }: { label: string; value: number }) => (
  <div className='rounded-xl border border-border bg-card px-3 py-2 text-center'>
    <p className='text-lg font-semibold tabular-nums'>{value}</p>
    <p className='text-xs text-muted-foreground'>{label}</p>
  </div>
)

/**
 * Everything one member has handled or will handle: every meeting assigned to
 * them, E-Consultations and Suits, newest first, with the totals on top.
 */
const MemberHistory = ({
  member,
  onClose,
}: {
  member: TeamMemberView
  onClose: () => void
}) => {
  const { data, loading, error } = useAsync(
    () => AdminAPI.get<History>(`team/members/${member.id}/history`),
    [member.id],
  )

  return (
    <SidePanel
      title={`Historique — ${member.name}`}
      subtitle={member.roleLabel}
      onClose={onClose}
    >
      {error && <Notice tone='error'>{error}</Notice>}
      {loading && !data ? (
        <Skeletons count={4} />
      ) : data ? (
        <>
          <div className='grid grid-cols-3 gap-2 sm:grid-cols-5'>
            <Total label='Rendez-vous' value={data.totals.total} />
            <Total label='À venir' value={data.totals.upcoming} />
            <Total label='E-Consultations' value={data.totals.econsultation} />
            <Total label='Suits' value={data.totals.suits} />
            <Total label='Annulés' value={data.totals.cancelled} />
          </div>
          {data.items.length ? (
            <ul className='mt-4 space-y-2'>
              {data.items.map((item) => (
                <li
                  key={`${item.kind}:${item.id}`}
                  className='flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-border bg-card p-3'
                >
                  <div className='w-36 shrink-0'>
                    <p className='text-sm font-medium capitalize'>
                      {dayLabel(dayKeyOf(Date.parse(item.startAt)), true)}
                    </p>
                    <p className='text-xs tabular-nums text-muted-foreground'>
                      {timeOf(item.startAt)}
                      {item.endAt ? ` – ${timeOf(item.endAt)}` : ''}
                    </p>
                  </div>
                  <div className='min-w-0 flex-1'>
                    <div className='mb-0.5 flex flex-wrap items-center gap-1.5'>
                      <Badge tone={item.kind === 'suits' ? 'warn' : 'info'}>
                        {KIND_LABEL[item.kind]}
                      </Badge>
                      <Badge tone={toneOf(item)}>{labelOf(item)}</Badge>
                      {item.hasReport && (
                        <span
                          title='Compte rendu rédigé'
                          className='inline-flex items-center gap-1 text-xs text-success'
                        >
                          <LuFileText /> Compte rendu
                        </span>
                      )}
                    </div>
                    <p className='truncate text-sm font-medium'>
                      {item.person.name}
                    </p>
                  </div>
                  {item.meetLink && (
                    <ButtonLink href={item.meetLink} external size='sm'>
                      <LuVideo /> Meet
                    </ButtonLink>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title='Aucun rendez-vous pour l’instant'>
              Les rendez-vous qui seront attribués à {member.name} apparaîtront
              ici.
            </EmptyState>
          )}
        </>
      ) : null}
    </SidePanel>
  )
}

export default MemberHistory
