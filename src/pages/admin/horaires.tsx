import Link from 'next/link'
import React from 'react'

import { AdminAPI } from '@/api/admin.api'
import { WeeklyHour, WeeklyHours } from '@/api/space.api'
import AdminFrame from '@/components/Admin/AdminFrame'
import { TeamMemberView } from '@/components/Admin/meetingsView'
import useAsync from '@/components/Admin/useAsync'
import { ButtonLink, Card, Hero, Notice, Skeletons } from '@/components/Lv/ui'
import WeekEditor from '@/components/Lv/WeekEditor'

type TeamHours = WeeklyHours & { members: number }

/**
 * The team works to one schedule. Saving it gives exactly these hours to every
 * member, and the booking (E-Consultation, Suits) offers a slot whenever at least
 * one competent member is free inside them.
 */
const Page = () => {
  const members = useAsync(
    () => AdminAPI.get<TeamMemberView[]>('team/members'),
    [],
  )
  const count = members.data?.length ?? 0

  return (
    <AdminFrame title='Horaires'>
      <Hero
        title='Horaires de l’équipe'
        subtitle='Un seul horaire pour toute l’équipe. Il alimente la réservation des E-Consultations et des rendez-vous Suits : un créneau est proposé tant qu’au moins un membre compétent est libre, sans jamais donner deux rendez-vous en même temps à la même personne.'
        actions={
          <ButtonLink href='/admin/equipe' variant='hero'>
            Gérer l’équipe
          </ButtonLink>
        }
      />

      {members.error && <Notice tone='error'>{members.error}</Notice>}

      {members.loading && !members.data ? (
        <Skeletons count={3} />
      ) : count ? (
        <>
          <Notice tone='info'>
            Ces horaires s’appliquent à{' '}
            {count === 1 ? 'l’unique membre' : `vos ${count} membres`} et aux
            prochains membres ajoutés.
          </Notice>
          <WeekEditor
            load={() => AdminAPI.get<TeamHours>('team/hours')}
            save={(hours: WeeklyHour[]) =>
              AdminAPI.put<TeamHours>('team/hours', { hours })
            }
            savedMessage='Horaires enregistrés pour toute l’équipe : la réservation les utilise dès maintenant.'
          />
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
