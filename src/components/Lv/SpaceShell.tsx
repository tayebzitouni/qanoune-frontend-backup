import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import { IconType } from 'react-icons'
import { LuLogOut, LuMenu, LuX } from 'react-icons/lu'

import LegalNoticeBar from '@/components/Legal/LegalNoticeBar'

import { Avatar, cx } from './ui'

export type NavItem = {
  href: string
  label: string
  icon: IconType
  active?: boolean
  /** A small count beside the label, e.g. unread messages. */
  count?: number
}

export type NavGroup = { title: string; items: NavItem[] }

type Props = {
  /** "Espace admin", "Espace cabinet", "Espace client". */
  spaceLabel: string
  groups: NavGroup[]
  user: { name: string; role: string }
  onLogout: () => void
  /** Sits in the header beside the user: the notification bell. */
  headerExtra?: React.ReactNode
  children: React.ReactNode
}

const Nav = ({
  groups,
  onNavigate,
}: {
  groups: NavGroup[]
  onNavigate?: () => void
}) => (
  <nav aria-label="Navigation de l'espace" className='space-y-6'>
    {groups.map((group) => (
      <div key={group.title}>
        <p className='px-3 text-[0.68rem] font-semibold uppercase tracking-wider text-primary-foreground/60'>
          {group.title}
        </p>
        <ul className='mt-2 space-y-1'>
          {group.items.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link href={item.href}>
                  <a
                    aria-current={item.active ? 'page' : undefined}
                    onClick={onNavigate}
                    className={cx(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-gold',
                      item.active
                        ? 'bg-primary-foreground/15 font-medium text-primary-foreground'
                        : 'text-primary-foreground/80 hover:bg-primary-foreground/10',
                    )}
                  >
                    <Icon
                      className={cx(
                        'size-4 shrink-0',
                        item.active && 'text-gold',
                      )}
                    />
                    <span className='min-w-0 flex-1 truncate'>
                      {item.label}
                    </span>
                    {!!item.count && (
                      <span className='rounded-full bg-gold px-1.5 text-[0.65rem] font-semibold text-gold-foreground'>
                        {item.count}
                      </span>
                    )}
                  </a>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    ))}
  </nav>
)

const Brand = ({ spaceLabel }: { spaceLabel: string }) => (
  <div className='px-3'>
    <Link href='/'>
      <a className='block' aria-label='Qanoune, retour au site'>
        <img
          src='/img/logo_qa_white.svg'
          alt='Qanoune'
          className='block h-11 w-auto'
        />
      </a>
    </Link>
    <p className='text-xs text-primary-foreground/70'>{spaceLabel}</p>
  </div>
)

/**
 * The frame every space shares: a fixed sidebar on large screens, a drawer
 * below, and a slim header with who is signed in.
 */
const SpaceShell = ({
  spaceLabel,
  groups,
  user,
  onLogout,
  headerExtra,
  children,
}: Props) => {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div
      className='min-h-screen bg-muted/40'
      style={{
        backgroundImage: "url('/img/bg_10.svg')",
        backgroundPosition: 'center top',
        backgroundSize: '1838px auto',
        backgroundRepeat: 'repeat-y',
      }}
    >
      <aside className='bg-hero-gradient fixed inset-y-0 left-0 hidden w-64 flex-col gap-8 overflow-y-auto py-6 lg:flex'>
        <Brand spaceLabel={spaceLabel} />
        <div className='px-3'>
          <Nav groups={groups} />
        </div>
      </aside>

      {open && (
        <div className='fixed inset-0 z-40 lg:hidden'>
          <button
            type='button'
            aria-label='Fermer le menu'
            className='absolute inset-0 bg-primary-deep/60'
            onClick={() => setOpen(false)}
          />
          <aside className='bg-hero-gradient relative flex h-full w-64 flex-col gap-8 overflow-y-auto py-6 shadow-lift'>
            <button
              type='button'
              aria-label='Fermer le menu'
              onClick={() => setOpen(false)}
              className='absolute right-3 top-3 rounded-md p-1.5 text-primary-foreground/80 hover:bg-primary-foreground/10'
            >
              <LuX className='size-5' />
            </button>
            <Brand spaceLabel={spaceLabel} />
            <div className='px-3'>
              <Nav groups={groups} onNavigate={() => setOpen(false)} />
            </div>
          </aside>
        </div>
      )}

      <div className='lg:pl-64'>
        <header className='sticky top-0 z-30 grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur md:px-6'>
          <div className='flex min-w-0 items-center gap-2'>
            <button
              type='button'
              aria-label='Ouvrir le menu'
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className='rounded-md p-2 text-primary-deep hover:bg-muted lg:hidden'
            >
              <LuMenu className='size-5' />
            </button>
            <p className='truncate text-sm font-medium text-primary-deep'>
              {spaceLabel}
            </p>
          </div>
          <div className='flex items-center gap-3'>
            {headerExtra}
            <div className='hidden text-right sm:block'>
              <p className='text-sm font-medium leading-tight text-primary-deep'>
                {user.name}
              </p>
              <p className='text-xs text-muted-foreground'>{user.role}</p>
            </div>
            <Avatar name={user.name} />
            <button
              type='button'
              aria-label='Se déconnecter'
              title='Se déconnecter'
              onClick={onLogout}
              className='rounded-md p-2 text-muted-foreground hover:bg-muted'
            >
              <LuLogOut className='size-4' />
            </button>
          </div>
        </header>
        <main className='mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8'>
          <LegalNoticeBar variant='space' />
          {children}
        </main>
      </div>
    </div>
  )
}

export default SpaceShell
