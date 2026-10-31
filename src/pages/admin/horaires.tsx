import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

import { AdminAPI } from '@/api/admin.api'
import { WeeklyHour, WeeklyHours } from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { TeamMemberView } from '@/components/Admin/meetingsView'
import useAsync from '@/components/Admin/useAsync'
import { ButtonLink, Card, Hero, Notice, Skeletons } from '@/components/Lv/ui'
import WeekEditor from '@/components/Lv/WeekEditor'

const Page = () => {
  const router = useRouter()
  const members = useAsync(
    () => AdminAPI.get<TeamMemberView[]>('team/members'),
    [],
  )
  const [memberId, setMemberId] = useState('')

  const list = members.data ?? []
  const asked =
    typeof router.query.member === 'string' ? router.query.member : ''

  useEffect(() => {
    if (!list.length) return
    setMemberId((current) =>
      list.some((entry) => entry.id === current)
        ? current
        : list.find((entry) => entry.id === asked)?.id ?? list[0].id,
    )
  }, [list, asked])

  const selected = list.find((entry) => entry.id === memberId)

  return (
    <AdminFrame title='Horaires'>
      <Hero
        title='Horaires de l’équipe'
        subtitle='Une seule source : les horaires de chaque membre alimentent la réservation des E-Consultations, la réservation Suits des nouveaux cabinets et celle des cabinets qui passent à Suits. Un créneau est proposé tant qu’au moins un membre compétent est libre.'
        actions={
          <ButtonLink href='/admin/equipe' variant='hero'>
            Gérer l’équipe
          </ButtonLink>
        }
      />

      {members.error && <Notice tone='error'>{members.error}</Notice>}

      {members.loading && !members.data ? (
        <Skeletons count={3} />
      ) : list.length ? (
        <>
          <div className='mb-4 flex flex-wrap items-center gap-3'>
            <label className='flex items-center gap-2 text-sm font-medium'>
              Membre
              <select
                className='h-10 rounded-md border border-input bg-background px-3 text-sm'
                value={memberId}
                onChange={(event) => setMemberId(event.target.value)}
              >
                {list.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name} · {entry.roleLabel}
                    {entry.isActive ? '' : ' (inactif)'}
                  </option>
                ))}
              </select>
            </label>
            {selected && !selected.isActive && (
              <span className='text-sm text-muted-foreground'>
                Ce membre est inactif : ses horaires ne sont pas proposés.
              </span>
            )}
          </div>
          {selected && (
            <WeekEditor
              key={selected.id}
              load={() =>
                AdminAPI.get<WeeklyHours>(`team/members/${selected.id}/hours`)
              }
              save={(hours: WeeklyHour[]) =>
                AdminAPI.put<WeeklyHours>(`team/members/${selected.id}/hours`, {
                  hours,
                })
              }
              savedMessage='Horaires enregistrés : la réservation les utilise dès maintenant.'
            />
          )}
        </>
      ) : (
        <>
          <Notice tone='info'>
            Aucun membre n’est encore dans l’équipe : la réservation utilise
            l’agenda commun ci-dessous. Ajoutez un premier membre dans{' '}
            <Link href='/admin/equipe'>
              <a className='underline'>Équipe</a>
            </Link>{' '}
            pour passer à la répartition par personne ; il démarre avec ces
            horaires.
          </Notice>
          <Card title='Agenda commun (jusqu’à l’arrivée du premier membre)'>
            <WeekEditor
              load={() => AdminAPI.get<WeeklyHours>('space/hours')}
              save={(hours: WeeklyHour[]) =>
                AdminAPI.put<WeeklyHours>('space/hours', { hours })
              }
              savedMessage='Horaires enregistrés : la réservation les utilise dès maintenant.'
            />
          </Card>
        </>
      )}
    </AdminFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
