import Head from 'next/head'
import { useRouter } from 'next/router'
import React, { useEffect } from 'react'
import {
  LuBadgeCheck,
  LuBell,
  LuHistory,
  LuMailX,
  LuBookOpen,
  LuCalendarClock,
  LuCalendarDays,
  LuCreditCard,
  LuCrown,
  LuLayoutDashboard,
  LuMail,
  LuMegaphone,
  LuPackage,
  LuFileText,
  LuHeartHandshake,
  LuScale,
  LuSend,
  LuUsers,
} from 'react-icons/lu'

import LvRoot from '@/components/Lv/LvRoot'
import SpaceShell, { NavGroup } from '@/components/Lv/SpaceShell'
import { Button, ButtonLink, Card, Skeletons } from '@/components/Lv/ui'
import { useSession } from '@/components/session/SessionProvider'
import { NotificationBell } from '@/components/Space/Notifications'

const NAV: {
  title: string
  items: Omit<NavGroup['items'][number], 'active'>[]
}[] = [
  {
    title: 'Pilotage',
    items: [
      { href: '/admin', label: 'Vue d’ensemble', icon: LuLayoutDashboard },
      { href: '/admin/paiements', label: 'Paiements', icon: LuCreditCard },
      { href: '/admin/notifications', label: 'Notifications', icon: LuBell },
      { href: '/admin/journal', label: 'Journal d’activité', icon: LuHistory },
    ],
  },
  {
    title: 'Personnes',
    items: [
      { href: '/admin/cabinets', label: 'Cabinets', icon: LuScale },
      { href: '/admin/suits', label: 'Demandes Suits', icon: LuCrown },
      { href: '/admin/clients', label: 'Clients', icon: LuUsers },
    ],
  },
  {
    title: 'Catalogue et agenda',
    items: [
      { href: '/admin/offres', label: 'Offres', icon: LuPackage },
      { href: '/admin/abonnements', label: 'Abonnements', icon: LuBadgeCheck },
      {
        href: '/admin/rendez-vous',
        label: 'Rendez-vous',
        icon: LuCalendarDays,
      },
    ],
  },
  {
    title: 'Équipe',
    items: [
      { href: '/admin/equipe', label: 'Membres et historique', icon: LuUsers },
      {
        href: '/admin/horaires',
        label: 'Horaires de l’équipe',
        icon: LuCalendarClock,
      },
    ],
  },
  {
    title: 'Contenus',
    items: [
      { href: '/admin/guides', label: 'Guides', icon: LuBookOpen },
      {
        href: '/admin/evenements',
        label: 'Webinaires & vidéos',
        icon: LuMegaphone,
      },
      {
        href: '/admin/partenaires',
        label: 'Partenaires',
        icon: LuHeartHandshake,
      },
      {
        href: '/admin/pages-legales',
        label: 'Pages légales',
        icon: LuFileText,
      },
    ],
  },
  {
    title: 'Communication',
    items: [
      { href: '/admin/campagnes', label: 'Campagnes e-mail', icon: LuSend },
      { href: '/admin/desabonnements', label: 'Désabonnements', icon: LuMailX },
    ],
  },
  {
    title: 'Support',
    items: [{ href: '/admin/messages', label: 'Messages', icon: LuMail }],
  },
]

const isActive = (href: string, pathname: string): boolean =>
  href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

/**
 * The frame of every /admin page: admins only, in the shared space shell.
 *
 * The session is the site's own (an httpOnly cookie), so signing in here and on
 * the site is the same act. Anyone who is not an administrator is told so
 * rather than shown a page whose every call would be refused.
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

  const groups: NavGroup[] = NAV.map((group) => ({
    title: group.title,
    items: group.items.map((item) => ({
      ...item,
      active: isActive(item.href, router.pathname),
    })),
  }))

  let body: React.ReactNode

  if (loading || signedOut) {
    body = (
      <div className='mx-auto max-w-xl px-4 py-16'>
        <Skeletons count={3} />
      </div>
    )
  } else if (session?.accountType !== 'ADMIN') {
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
                // eslint-disable-next-line no-nested-ternary
                session?.accountType === 'PRO'
                  ? '/espace-pro'
                  : session?.accountType === 'TEAM'
                    ? '/equipe'
                    : '/mon-espace'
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
    body = (
      <SpaceShell
        spaceLabel='Espace admin'
        groups={groups}
        user={{
          name:
            [session.firstName, session.lastName].filter(Boolean).join(' ') ||
            'Équipe Qanoune',
          role: 'Administrateur',
        }}
        headerExtra={<NotificationBell allHref='/admin/notifications' />}
        onLogout={async () => {
          await signOut()
          router.push('/admin/connexion')
        }}
      >
        {children}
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
