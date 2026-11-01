import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { LuCalendarDays } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import { navFor } from '@/components/Admin/adminNav'
import useAsync from '@/components/Admin/useAsync'
import LvRoot from '@/components/Lv/LvRoot'
import SpaceShell from '@/components/Lv/SpaceShell'
import { Button, ButtonLink, Card, Skeletons } from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'
import { NotificationBell } from '@/components/Space/Notifications'

/**
 * The frame of the team member's own space.
 *
 * A team account (or an administrator who takes meetings) lands here; clients and
 * cabinets are told it is not their space. It reads only the member's own meetings
 * (the API enforces that, this page only asks for them).
 */
const TeamFrame = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => {
  const router = useRouter()
  const { session, loading, signOut } = useSession()

  const signedOut = !loading && !session
  useEffect(() => {
    if (signedOut)
      router.replace(`/login?next=${encodeURIComponent('/equipe')}`)
  }, [signedOut, router])

  const allowed =
    session?.accountType === 'TEAM' || session?.accountType === 'ADMIN'
  const isTeam = session?.accountType === 'TEAM'
  const mine = useAsync(
    () =>
      AdminAPI.get<{
        member: { permissions: string[]; isActive: boolean } | null
      }>('team/mine'),
    [isTeam],
    isTeam,
  )
  // The pages the administrator gave this member (an administrator sees them all
  // in their own admin menu, so none are repeated here).
  const granted =
    isTeam && mine.data?.member?.isActive ? mine.data.member.permissions : []

  let body: React.ReactNode
  if (loading || signedOut) {
    body = (
      <div className='mx-auto max-w-xl px-4 py-16'>
        <Skeletons count={3} />
      </div>
    )
  } else if (!allowed) {
    body = (
      <div className='mx-auto max-w-lg px-4 py-16'>
        <Card title='Espace réservé à l’équipe Qanoune'>
          <p className='text-sm text-muted-foreground'>
            Ce compte n’est pas un compte d’équipe.
          </p>
          <div className='mt-4 flex flex-wrap gap-2'>
            <ButtonLink
              href={
                session?.accountType === 'PRO' ? '/espace-pro' : '/mon-espace'
              }
            >
              Aller à mon espace
            </ButtonLink>
            <Button
              variant='outline'
              onClick={async () => {
                await signOut()
                router.push('/login?next=%2Fequipe')
              }}
            >
              Changer de compte
            </Button>
          </div>
        </Card>
      </div>
    )
  } else {
    body = (
      <SpaceShell
        spaceLabel='Espace équipe'
        groups={[
          {
            title: 'Mon travail',
            items: [
              {
                href: '/equipe',
                label: 'Mes rendez-vous',
                icon: LuCalendarDays,
                active: true,
              },
            ],
          },
          ...navFor(granted, '/equipe').filter(
            (group) => group.title !== 'Support' || group.items.length > 0,
          ),
        ]}
        user={{
          name:
            [session?.firstName, session?.lastName].filter(Boolean).join(' ') ||
            'Équipe Qanoune',
          role: session?.accountType === 'ADMIN' ? 'Administrateur' : 'Équipe',
        }}
        headerExtra={<NotificationBell allHref='/equipe' />}
        onLogout={async () => {
          await signOut()
          router.push('/login?next=%2Fequipe')
        }}
      >
        {children}
      </SpaceShell>
    )
  }

  return (
    <>
      <Head>
        <title>{`${title} | Qanoune équipe`}</title>
        <meta name='robots' content='noindex' />
      </Head>
      <LvRoot>{body}</LvRoot>
    </>
  )
}

export default TeamFrame
