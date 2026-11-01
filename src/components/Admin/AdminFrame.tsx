import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import { LuCalendarDays } from 'react-icons/lu'

import { AdminAPI } from '@/api/admin.api'
import LvRoot from '@/components/Lv/LvRoot'
import SpaceShell, { NavGroup } from '@/components/Lv/SpaceShell'
import { Button, ButtonLink, Card, Skeletons } from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'
import { NotificationBell } from '@/components/Space/Notifications'

import { mayOpen, navFor } from './adminNav'
import useAsync from './useAsync'

/**
 * The frame of every /admin page.
 *
 * Administrators see every page. A team member is let in too, but only with the
 * pages the administrator gave them: the others are not in their menu and, if
 * typed in the address bar, are refused here (and by the API, which checks every
 * request). Anyone else is told this is not their space.
 *
 * The session is the site's own (an httpOnly cookie), so signing in here and on
 * the site is the same act.
 */
const AdminFrame = ({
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
    if (signedOut) {
      router.replace(
        `/admin/connexion?next=${encodeURIComponent(router.asPath)}`,
      )
    }
  }, [signedOut, router])

  const isTeam = session?.accountType === 'TEAM'
  const isAdmin = session?.accountType === 'ADMIN'
  const mine = useAsync(
    () =>
      AdminAPI.get<{
        member: { permissions: string[]; isActive: boolean } | null
      }>('team/mine'),
    [isTeam],
    isTeam,
  )
  const granted: string[] =
    mine.data?.member && mine.data.member.isActive
      ? mine.data.member.permissions
      : []

  const permissions: string[] | 'all' = isAdmin ? 'all' : granted
  const groups: NavGroup[] = isTeam
    ? [
        {
          title: 'Mon travail',
          items: [
            {
              href: '/equipe',
              label: 'Mes rendez-vous',
              icon: LuCalendarDays,
              active: false,
            },
          ],
        },
        ...navFor(permissions, router.pathname),
      ]
    : navFor(permissions, router.pathname)

  let body: React.ReactNode

  if (loading || signedOut || (isTeam && mine.loading && !mine.data)) {
    body = (
      <div className='mx-auto max-w-xl px-4 py-16'>
        <Skeletons count={3} />
      </div>
    )
  } else if (!isAdmin && !isTeam) {
    body = (
      <div className='mx-auto max-w-lg px-4 py-16'>
        <Card title='Espace réservé à l’équipe Qanoune'>
          <p className='text-sm text-muted-foreground'>
            Ce compte n’a pas accès à l’administration. Les cabinets retrouvent
            leur espace sur le site, les clients aussi.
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
                router.push('/admin/connexion')
              }}
            >
              Changer de compte
            </Button>
          </div>
        </Card>
      </div>
    )
  } else {
    const allowed = mayOpen(permissions, router.pathname)
    body = (
      <SpaceShell
        spaceLabel={isAdmin ? 'Espace admin' : 'Espace équipe'}
        groups={groups}
        user={{
          name:
            [session?.firstName, session?.lastName].filter(Boolean).join(' ') ||
            'Équipe Qanoune',
          role: isAdmin ? 'Administrateur' : 'Équipe',
        }}
        headerExtra={<NotificationBell allHref='/admin/notifications' />}
        onLogout={async () => {
          await signOut()
          router.push('/admin/connexion')
        }}
      >
        {allowed ? (
          children
        ) : (
          <Card title='Page non autorisée'>
            <p className='text-sm text-muted-foreground'>
              Votre compte n’a pas accès à cette page. Demandez à un
              administrateur de vous l’ouvrir depuis « Équipe ».
            </p>
            <div className='mt-4'>
              <ButtonLink href='/equipe'>Retour à mon espace</ButtonLink>
            </div>
          </Card>
        )}
      </SpaceShell>
    )
  }

  return (
    <>
      <Head>
        <title>{`${title} | Qanoune admin`}</title>
        <meta name='robots' content='noindex' />
      </Head>
      <LvRoot>{body}</LvRoot>
    </>
  )
}

export default AdminFrame
