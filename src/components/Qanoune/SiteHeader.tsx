import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import type { IconType } from 'react-icons'
import {
  LuBookOpen,
  LuCalendarDays,
  LuChevronDown,
  LuFileSignature,
  LuCalendarCheck,
  LuLock,
  LuLogOut,
  LuMenu,
  LuMessageSquare,
  LuPlayCircle,
  LuSparkles,
  LuUser,
  LuX,
} from 'react-icons/lu'

import { Session } from '@/api/models/session'
import SpaceAPI from '@/api/space.api'
import {
  clientMenuEntries,
  clientSpaceHomeHref,
  SpaceMenuKey,
} from '@/components/Client/spaceMenu'
import { whatTheAccountHas } from '@/components/Client/spaceSections'
import { signInHref, useSession } from '@/components/session/SessionProvider'
import { t } from '@/i18n'

/*
 * Site header.
 *
 * Ported from the Qanoune Connect export (components/qanoune/site-header.tsx),
 * replacing UI/CustomNavbar — react-bootstrap Navbar inside a react-stickynode
 * wrapper, positioned `fixed` over every hero.
 *
 * Two deliberate departures from the export:
 *
 *  - The links are the ones that exist. The export's bar also carried
 *    Contratèque, LawAsis, Adhésion and Qui sommes-nous, none of which are
 *    pages here, and dropped FAQ and the Documentation menu, which are. A nav
 *    item that 404s is worse than a shorter bar.
 *  - Documentation stays a dropdown (Guides juridiques, Webinaires), as today.
 *    The export had no submenu because it had no such pages.
 *
 * It sits in the flow rather than over the content, which is the export's
 * behaviour and the reason every hero's top padding shrank: the old header was
 * `position: fixed`, so each one carried ~155px of clearance.
 */

type NavItem = {
  href: string
  label: string
  children?: { href: string; label: string; icon?: IconType }[]
}

/*
 * Order follows the 2026-08-17 export: Accueil, Annuaire, E-services,
 * Réservation, LawAsis, Contratèque, Présentation, FAQ.
 *
 * Contratèque and Présentation are omitted — the export gained pages for them,
 * this site still has none, and a nav link that 404s is worse than a shorter bar.
 * LawAsis is this site's Documentation menu: as on the Lovable page it lists
 * Événements, Vidéothèque, Guides and Contratèque, each with its icon. Events
 * live on the LawAsis page itself (there is no separate page), so that entry
 * scrolls to its section; the other three keep their own pages.
 */
const LINKS: NavItem[] = [
  { href: '/', label: 'Accueil' },
  { href: '/annuaire', label: 'Annuaire' },
  { href: '/service', label: 'E-services' },
  { href: '/reservation', label: 'Réservation' },
  {
    href: '/lawasis',
    label: 'LawAsis',
    children: [
      {
        href: '/lawasis#evenements',
        label: 'Événements',
        icon: LuCalendarDays,
      },
      {
        href: '/lawasis#videotheque',
        label: 'Vidéothèque',
        icon: LuPlayCircle,
      },
      { href: '/lawasis#guides', label: 'Guides', icon: LuBookOpen },
      {
        href: '/lawasis#contractek',
        label: 'Contratèque',
        icon: LuFileSignature,
      },
    ],
  },
  { href: '/presentation', label: 'Qui sommes-nous' },
  { href: '/faq', label: 'FAQ' },
]

/** Marks the section, so /annuaire/<id> still highlights Annuaire. */
const isCurrent = (pathname: string, item: NavItem): boolean => {
  // A target may carry an anchor (/lawasis#evenements): only its path counts.
  const targets = (
    item.children
      ? [item.href, ...item.children.map((c) => c.href)]
      : [item.href]
  ).map((target) => target.split('#')[0])
  return targets.some((t) => pathname === t || pathname.startsWith(`${t}/`))
}

/*
 * Key for the account dropdown in `openMenu`.
 *
 * It shares that one piece of state with the Documentation menu so that opening
 * either closes the other. Prefixed so it cannot collide with a nav label.
 */
const ACCOUNT_MENU = '__account'

/*
 * The account menu of a signed-in client: always messages, consultations and the
 * subscription (closed, and leading to the offers, until one is paid). A visitor who
 * is not signed in has no menu: the « Mon espace » button asks them to log in or
 * create an account (with Google as an option on that page).
 */
const MENU_ICONS: Record<SpaceMenuKey, IconType> = {
  messages: LuMessageSquare,
  consultations: LuCalendarCheck,
  subscription: LuSparkles,
  space: LuMessageSquare,
}

const MENU_LABELS: Record<SpaceMenuKey, string> = {
  messages: 'Mes messages',
  consultations: 'Mes consultations',
  subscription: 'Mon abonnement',
  space: 'Messages & consultations',
}

/** Pages that make no sense once signed out, so signing out must leave them. */
const SESSION_ONLY = ['/mes-rendez-vous', '/espace-pro', '/mon-espace']

const accountSpaceHref = (session: Session): string =>
  session.accountType.toUpperCase() === 'CLIENT' ? '/mon-espace' : '/espace-pro'

const fullName = (s: Session): string =>
  [s.firstName, s.lastName].filter(Boolean).join(' ') || s.email

/** Two letters for the avatar, falling back to the email when there is no name. */
const initials = (s: Session): string =>
  `${s.firstName.charAt(0)}${s.lastName.charAt(0)}`.toUpperCase() ||
  s.email.charAt(0).toUpperCase()

const SiteHeader = () => {
  const router = useRouter()
  const { session: signedIn, loading, signOut } = useSession()
  // An account whose offer is not paid yet is not shown as open: no account chip
  // and no menu until the payment has landed (the funnel itself keeps working).
  const session = signedIn?.registrationPending ? null : signedIn
  // What a signed-in client has (messages, consultations, a paid subscription).
  // Loaded as soon as they are known, so the avatar never lands on a buy page.
  const [have, setHave] = useState<ReturnType<typeof whatTheAccountHas> | null>(
    null,
  )
  const isClient = session?.accountType?.toUpperCase() === 'CLIENT'
  useEffect(() => {
    if (!isClient) {
      setHave(null)
      return undefined
    }
    let cancelled = false
    SpaceAPI.mine()
      .then((space) => {
        if (!cancelled) setHave(whatTheAccountHas(space))
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [isClient, session?.accountId])
  const learnWhatTheClientHas = () => {
    if (!isClient || have) return
    SpaceAPI.mine()
      .then((space) => setHave(whatTheAccountHas(space)))
      .catch(() => undefined)
  }
  const entries = isClient ? clientMenuEntries(have) : []
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)

  // Avatar / name: dashboard if subscribed, else messages & consultations if
  // both are open, else the one open feature — never the offer / buy pages.
  const spaceHomeHref = !session
    ? '/mon-espace'
    : !isClient
      ? accountSpaceHref(session)
      : clientSpaceHomeHref(have)

  // A navigation should not leave the drawer or a submenu hanging open.
  useEffect(() => {
    setDrawerOpen(false)
    setOpenMenu(null)
  }, [router.asPath])

  /*
   * Dismiss an open dropdown on an outside click or on Escape.
   *
   * Both menus live in a .qa_hdr_menu wrapper, so one closest() test covers
   * them. This matters more now than it did for Documentation alone: an account
   * menu holds the sign-out button, and one you cannot dismiss is a trap.
   */
  useEffect(() => {
    if (!openMenu) return undefined

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element) || !target.closest('.qa_hdr_menu')) {
        setOpenMenu(null)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [openMenu])

  const handleSignOut = async () => {
    setSigningOut(true)
    setOpenMenu(null)
    setDrawerOpen(false)
    try {
      await signOut()
      // Only move the visitor when staying put would show them a page that
      // needs a session. Signing out from /annuaire should leave them there.
      if (SESSION_ONLY.includes(router.pathname)) await router.push('/')
    } finally {
      setSigningOut(false)
    }
  }

  return (
    /*
     * The drawer is a SIBLING of <header>, not a child.
     *
     * .qa_hdr carries backdrop-filter, and per spec backdrop-filter — like
     * filter and transform — makes an element a containing block for
     * fixed-position descendants. Nested inside it, the drawer's
     * `position: fixed; top: 0; bottom: 0` resolved against the header's 69px
     * box instead of the viewport: it rendered 68px tall, so only its logo and
     * close button showed and the links overflowed out of sight.
     */
    <>
      <header className='qa_hdr'>
        {/*
          Contact strip. Inside the sticky header rather than beside it, so both
          travel together and the drawer stays clear of the backdrop-filter
          containing block (see the note below).

          The number is the site's own, as the footer's ContactsWidget already
          publishes it. wa.me wants E.164 with no leading zero, so 33638050287 —
          the footer's api.whatsapp.com link says +330638050287, which has a
          stray 0.
        */}
        <div className='qa_topbar'>
          <div className='qa_topbar_inner'>
            <span>{t('topbar_contact')}</span>
            <a
              className='qa_topbar_wa'
              href='https://wa.me/33638050287'
              target='_blank'
              rel='noopener noreferrer'
              aria-label={t('topbar_whatsapp')}
            >
              <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                <path d='M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.38-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.27-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm0 18.02c-1.5 0-2.98-.4-4.27-1.17l-.31-.18-3.13.82.84-3.05-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.83 2.41a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.27-8.15 8.27z' />
              </svg>
            </a>
            <a className='qa_topbar_tel' href='tel:+33638050287'>
              +33 (0) 6 38 05 02 87
            </a>
          </div>
        </div>

        <div className='qa_hdr_inner'>
          <div className='qa_hdr_left'>
            <Link href='/'>
              <a className='qa_hdr_logo' aria-label='Qanoune, accueil'>
                <img src='/img/logo_qa.svg' alt='Qanoune' />
              </a>
            </Link>

            <nav className='qa_hdr_nav' aria-label='Navigation principale'>
              {LINKS.map((item) =>
                item.children ? (
                  <div className='qa_hdr_menu' key={item.label}>
                    <button
                      type='button'
                      className={`qa_hdr_link${
                        isCurrent(router.pathname, item) ? ' is_current' : ''
                      }`}
                      aria-expanded={openMenu === item.label}
                      onClick={() =>
                        setOpenMenu(openMenu === item.label ? null : item.label)
                      }
                    >
                      {item.label} <LuChevronDown />
                    </button>
                    {openMenu === item.label && (
                      <div className='qa_hdr_dropdown is_docs'>
                        {item.children.map((c) => (
                          <Link href={c.href} key={c.href}>
                            <a onClick={() => setOpenMenu(null)}>
                              {c.icon && <c.icon aria-hidden='true' />}
                              {c.label}
                            </a>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link href={item.href} key={item.href}>
                    <a
                      className={`qa_hdr_link${
                        isCurrent(router.pathname, item) ? ' is_current' : ''
                      }`}
                    >
                      {item.label}
                    </a>
                  </Link>
                ),
              )}
            </nav>
          </div>

          <div className='qa_hdr_right'>
            {/*
              Auth slot.

              It renders the signed-out call to action on the server — which is
              right for most visitors — and hides itself until
              /api/session/me answers. `loading` exists for exactly this; see
              SessionProvider. Hiding rather than unmounting holds the width, so
              a signed-in visitor gets no flash of the signed-out buttons
              and the bar does not jump when the answer arrives.
            */}
            <div
              className='qa_hdr_auth'
              style={{ visibility: loading ? 'hidden' : 'visible' }}
            >
              {session ? (
                <div className='qa_hdr_menu'>
                  <div className='qa_hdr_account'>
                    <Link href={spaceHomeHref}>
                      <a
                        className='qa_hdr_account_who'
                        aria-label={t('nav_my_space')}
                        onClick={() => setOpenMenu(null)}
                      >
                        <span className='qa_hdr_avatar' aria-hidden='true'>
                          {initials(session)}
                        </span>
                        <span className='qa_hdr_account_name'>
                          {session.firstName || session.email}
                        </span>
                      </a>
                    </Link>
                    <button
                      type='button'
                      className='qa_hdr_account_toggle'
                      aria-label={t('nav_account_menu')}
                      aria-haspopup='menu'
                      aria-expanded={openMenu === ACCOUNT_MENU}
                      onClick={() => {
                        learnWhatTheClientHas()
                        setOpenMenu(
                          openMenu === ACCOUNT_MENU ? null : ACCOUNT_MENU,
                        )
                      }}
                    >
                      <LuChevronDown />
                    </button>
                  </div>

                  {openMenu === ACCOUNT_MENU && (
                    <div className='qa_hdr_dropdown is_account' role='menu'>
                      <p className='qa_hdr_dropdown_who'>
                        {t('nav_signed_in_as')}
                        <strong>{session.email}</strong>
                      </p>
                      {isClient ? (
                        entries.map((entry) => {
                          const Icon = MENU_ICONS[entry.key]
                          return (
                            <Link href={entry.href} key={entry.key}>
                              <a
                                role='menuitem'
                                className={entry.locked ? 'is_locked' : ''}
                                onClick={() => setOpenMenu(null)}
                              >
                                <Icon aria-hidden='true' />{' '}
                                {MENU_LABELS[entry.key]}
                                {entry.locked && (
                                  <span
                                    className='qa_hdr_lock'
                                    data-tip={entry.hint}
                                    aria-label={entry.hint}
                                  >
                                    <LuLock aria-hidden='true' />
                                  </span>
                                )}
                              </a>
                            </Link>
                          )
                        })
                      ) : (
                        <Link href={accountSpaceHref(session)}>
                          <a role='menuitem' onClick={() => setOpenMenu(null)}>
                            <LuUser /> {t('nav_my_space')}
                          </a>
                        </Link>
                      )}
                      <button
                        type='button'
                        role='menuitem'
                        className='qa_hdr_signout'
                        disabled={signingOut}
                        onClick={handleSignOut}
                      >
                        <LuLogOut /> {t('nav_sign_out')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link href={signInHref('/mon-espace')}>
                    <a className='qa_btn is_outline qa_hdr_find'>Mon espace</a>
                  </Link>
                  <Link href='/espace-cabinet'>
                    <a className='qa_btn is_primary qa_hdr_cta'>
                      Espace cabinet
                    </a>
                  </Link>
                </>
              )}
            </div>

            <button
              type='button'
              className='qa_hdr_burger'
              aria-label='Ouvrir le menu'
              aria-expanded={drawerOpen}
              onClick={() => {
                learnWhatTheClientHas()
                setDrawerOpen(true)
              }}
            >
              <LuMenu />
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <>
          <div
            className='qa_hdr_backdrop'
            role='presentation'
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className='qa_hdr_drawer'
            role='dialog'
            aria-modal='true'
            aria-label='Navigation'
          >
            <div className='qa_hdr_drawer_head'>
              <img src='/img/logo_qa.svg' alt='Qanoune' />
              <button
                type='button'
                className='qa_hdr_drawer_close'
                aria-label='Fermer le menu'
                onClick={() => setDrawerOpen(false)}
              >
                <LuX />
              </button>
            </div>

            {/* Session is signed in — the drawer is the only place to see it
                below 640px, where the account chip is hidden. */}
            {!loading && session && (
              <Link href={spaceHomeHref}>
                <a
                  className='qa_hdr_drawer_user'
                  onClick={() => setDrawerOpen(false)}
                >
                  <span className='qa_hdr_avatar' aria-hidden='true'>
                    {initials(session)}
                  </span>
                  <span className='qa_hdr_drawer_user_id'>
                    <strong>{fullName(session)}</strong>
                    <small>{session.email}</small>
                  </span>
                </a>
              </Link>
            )}

            <nav className='qa_hdr_drawer_nav'>
              {/* Flattened: a submenu inside a drawer is a tap too many. */}
              {LINKS.flatMap((item) => item.children ?? [item]).map((l) => (
                <Link href={l.href} key={l.href}>
                  <a onClick={() => setDrawerOpen(false)}>{l.label}</a>
                </Link>
              ))}
              {loading ? null : session ? (
                <>
                  {isClient ? (
                    entries.map((entry) => (
                      <Link href={entry.href} key={entry.key}>
                        <a
                          className={entry.locked ? 'is_locked' : ''}
                          onClick={() => setDrawerOpen(false)}
                        >
                          {MENU_LABELS[entry.key]}
                          {entry.locked && (
                            <LuLock
                              className='qa_hdr_lock_inline'
                              aria-hidden='true'
                            />
                          )}
                          {entry.hint && (
                            <small className='qa_hdr_drawer_hint'>
                              {entry.hint}
                            </small>
                          )}
                        </a>
                      </Link>
                    ))
                  ) : (
                    <Link href={accountSpaceHref(session)}>
                      <a onClick={() => setDrawerOpen(false)}>
                        {t('nav_my_space')}
                      </a>
                    </Link>
                  )}
                  <button
                    type='button'
                    className='qa_btn is_outline is_full'
                    disabled={signingOut}
                    onClick={handleSignOut}
                  >
                    <LuLogOut /> {t('nav_sign_out')}
                  </button>
                </>
              ) : (
                <>
                  <Link href={signInHref('/mon-espace')}>
                    <a
                      className='qa_btn is_outline is_full'
                      onClick={() => setDrawerOpen(false)}
                    >
                      Mon espace
                    </a>
                  </Link>
                  <Link href='/espace-cabinet'>
                    <a
                      className='qa_btn is_primary is_full'
                      onClick={() => setDrawerOpen(false)}
                    >
                      Espace cabinet
                    </a>
                  </Link>
                </>
              )}
            </nav>
          </div>
        </>
      )}
    </>
  )
}

export default SiteHeader
