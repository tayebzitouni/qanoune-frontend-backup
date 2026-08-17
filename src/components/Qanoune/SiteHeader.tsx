import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { LuChevronDown, LuMenu, LuX } from 'react-icons/lu'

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

const LINKS: NavItem[] = [
  { href: '/annuaire', label: 'Annuaire' },
  { href: '/service', label: 'E-services' },
  {
    href: '/guides',
    label: 'Documentation',
    children: [
      { href: '/guides', label: 'Guides juridiques' },
      { href: '/webinar', label: 'Webinaires' },
    ],
  },
  { href: '/reservation', label: 'Réservation' },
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
