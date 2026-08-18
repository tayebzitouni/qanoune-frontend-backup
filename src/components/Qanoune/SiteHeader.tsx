import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuChevronDown, LuMenu, LuPhone, LuX } from 'react-icons/lu'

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
 *    Contratèque, LawAssis, Adhésion and Qui sommes-nous, none of which are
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
  children?: { href: string; label: string }[]
}

/*
 * Order follows the 2026-08-17 export: Accueil, Annuaire, E-services,
 * Réservation, LawAssis, Contratèque, Présentation, FAQ.
 *
 * Contratèque and Présentation are omitted — the export gained pages for them,
 * this site still has none, and a nav link that 404s is worse than a shorter bar.
 * LawAssis is this site's Documentation menu.
 */
const LINKS: NavItem[] = [
  { href: '/', label: 'Accueil' },
  { href: '/annuaire', label: 'Annuaire' },
  { href: '/service', label: 'E-services' },
  { href: '/reservation', label: 'Réservation' },
  {
    href: '/guides',
    label: 'Documentation',
    children: [
      { href: '/guides', label: 'Guides juridiques' },
      { href: '/webinar', label: 'Webinaires' },
    ],
  },
  { href: '/faq', label: 'FAQ' },
]

/** Marks the section, so /annuaire/<id> still highlights Annuaire. */
const isCurrent = (pathname: string, item: NavItem): boolean => {
  const targets = item.children?.map((c) => c.href) ?? [item.href]
  return targets.some((t) => pathname === t || pathname.startsWith(`${t}/`))
}

const SiteHeader = () => {
  const router = useRouter()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  // A navigation should not leave the drawer or a submenu hanging open.
  useEffect(() => {
    setDrawerOpen(false)
    setOpenMenu(null)
  }, [router.asPath])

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
              href='https://wa.me/33638050287'
              target='_blank'
              rel='noopener noreferrer'
              aria-label='WhatsApp Qanoune'
            >
              <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
                <path d='M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.76-1.66-2.06-.17-.3-.02-.46.13-.61.14-.14.3-.35.45-.53.15-.18.2-.3.3-.5.1-.2.05-.38-.02-.53-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.38-.27.3-1.04 1.02-1.04 2.48s1.06 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.27-1.38a9.9 9.9 0 0 0 4.76 1.21h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm0 18.02c-1.5 0-2.98-.4-4.27-1.17l-.31-.18-3.13.82.84-3.05-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.83 2.41a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.27-8.15 8.27z' />
              </svg>
              {t('topbar_whatsapp')}
            </a>
            <a href='tel:+33638050287'>
              <LuPhone /> +33 (0) 6 38 05 02 87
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
                      <div className='qa_hdr_dropdown'>
                        {item.children.map((c) => (
                          <Link href={c.href} key={c.href}>
                            <a onClick={() => setOpenMenu(null)}>{c.label}</a>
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
            <Link href='/annuaire'>
              <a className='qa_btn is_outline qa_hdr_find'>
                Trouver un professionnel
              </a>
            </Link>
            <Link href='/login'>
              <a className='qa_btn is_primary qa_hdr_cta'>
                Vous êtes un professionnel&nbsp;?
              </a>
            </Link>

            <button
              type='button'
              className='qa_hdr_burger'
              aria-label='Ouvrir le menu'
              aria-expanded={drawerOpen}
              onClick={() => setDrawerOpen(true)}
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

            <nav className='qa_hdr_drawer_nav'>
              {/* Flattened: a submenu inside a drawer is a tap too many. */}
              {LINKS.flatMap((item) => item.children ?? [item]).map((l) => (
                <Link href={l.href} key={l.href}>
                  <a onClick={() => setDrawerOpen(false)}>{l.label}</a>
                </Link>
              ))}
              <Link href='/login'>
                <a
                  className='qa_btn is_primary is_full'
                  onClick={() => setDrawerOpen(false)}
                >
                  Vous êtes un professionnel&nbsp;?
                </a>
              </Link>
            </nav>
          </div>
        </>
      )}
    </>
  )
}

export default SiteHeader
