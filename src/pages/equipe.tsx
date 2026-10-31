import React, { useMemo } from 'react'
import { LuCalendarCheck } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import MeetingList from '@/components/Admin/MeetingList'
import MeetingsAgenda from '@/components/Admin/MeetingsAgenda'
import {
  AgendaItem,
  dayKeyOf,
  isClosed,
  rangeFor,
} from '@/components/Admin/meetingsView'
import TeamFrame from '@/components/Admin/TeamFrame'
import useAsync from '@/components/Admin/useAsync'
import { Card, EmptyState, Hero, Notice, Skeletons } from '@/components/Lv/ui'

interface Mine {
  accountType: string
  member: { id: string; role: string; isActive: boolean } | null
}

const Page = () => {
  const today = dayKeyOf(Date.now())
  const mine = useAsync(() => AdminAPI.get<Mine>('team/mine'), [])
  const next = useAsync(
    () => AdminAPI.get<AgendaItem[]>('team/meetings', rangeFor(today, 14)),
    [today],
  )

  const { todays, upcoming } = useMemo(() => {
    const open = (next.data ?? []).filter((item) => !isClosed(item))
    return {
      todays: open.filter(
        (item) => dayKeyOf(Date.parse(item.startAt)) === today,
      ),
      upcoming: open
        .filter((item) => dayKeyOf(Date.parse(item.startAt)) > today)
        .slice(0, 8),
    }
  }, [next.data, today])

  return (
    <TeamFrame title='Mes rendez-vous'>
      <Hero
        title='Mes rendez-vous'
        subtitle='Les rendez-vous qui vous sont attribués : E-Consultations et rendez-vous Suits, avec le lien de visioconférence et votre compte rendu interne. Vous ne voyez que les vôtres.'
      />

      {mine.error && <Notice tone='error'>{mine.error}</Notice>}
      {mine.data && !mine.data.member && (
        <Notice tone='info'>
          Ce compte n’est pas encore membre de l’équipe : aucun rendez-vous ne
          peut lui être attribué. Un administrateur peut vous ajouter dans
          Équipe.
        </Notice>
      )}
      {mine.data?.member && !mine.data.member.isActive && (
        <Notice tone='warn'>
          Votre profil est inactif : aucun nouveau rendez-vous ne vous est
          attribué.
        </Notice>
      )}
      {next.error && <Notice tone='error'>{next.error}</Notice>}

      <div className='mb-8 space-y-6'>
        <Card title='Aujourd’hui'>
          {next.loading && !next.data ? (
            <Skeletons count={2} />
          ) : todays.length ? (
            <MeetingList items={todays} onChanged={next.reload} />
          ) : (
            <p className='text-sm text-muted-foreground'>
              Aucun rendez-vous aujourd’hui.
            </p>
          )}
        </Card>

        <Card title='À venir'>
          {next.loading && !next.data ? (
            <Skeletons count={2} />
          ) : upcoming.length ? (
            <MeetingList items={upcoming} onChanged={next.reload} />
          ) : (
            <EmptyState
              icon={<LuCalendarCheck />}
              title='Rien dans les deux semaines à venir'
            >
              Vos prochains rendez-vous apparaîtront ici dès qu’ils vous seront
              attribués.
            </EmptyState>
          )}
        </Card>
      </div>

      <h2 className='mb-3 text-lg font-semibold'>Mon calendrier</h2>
      <MeetingsAgenda endpoint='team/meetings' />
    </TeamFrame>
  )
}

Page.getLayout = (page: React.ReactNode) => page

export default Page
