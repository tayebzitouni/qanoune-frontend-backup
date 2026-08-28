import Link from 'next/link'
import React from 'react'
import {
  LuAward,
  LuBell,
  LuCalendarCheck,
  LuPieChart,
  LuHelpCircle,
  LuFileText,
  LuHome,
  LuMessageSquare,
  LuMonitor,
} from 'react-icons/lu'

/*
 * The espace-pro icon rail.
 *
 * Ported from the "Qanoune Dashboard" mockup: a fixed column of icons down the
 * left. Only the profile home exists as a page today; the rest are placeholders
 * for the dashboard's other sections and are marked disabled rather than linked
 * to routes that would 404 — a nav item that goes nowhere is worse than one that
 * plainly is not ready yet.
 */

type Item = {
  key: string
  label: string
  icon: React.ReactNode
  href?: string
  badge?: boolean
}

const ITEMS: Item[] = [
  { key: 'home', label: 'Mon profil', icon: <LuHome />, href: '/espace-pro' },
  { key: 'notifs', label: 'Notifications', icon: <LuBell />, badge: true },
  { key: 'messages', label: 'Messages', icon: <LuMessageSquare /> },
  { key: 'agenda', label: 'Rendez-vous', icon: <LuCalendarCheck /> },
  { key: 'docs', label: 'Documents', icon: <LuFileText /> },
  { key: 'stats', label: 'Statistiques', icon: <LuPieChart /> },
  { key: 'badges', label: 'Certifications', icon: <LuAward /> },
  { key: 'site', label: 'Mon site', icon: <LuMonitor /> },
  { key: 'help', label: 'Aide', icon: <LuHelpCircle /> },
]

const Sidebar = ({ active = 'home' }: { active?: string }) => (
  <nav className='ep_rail' aria-label="Navigation de l'espace professionnel">
    {ITEMS.map((item) => {
      const className = `ep_rail_item${item.key === active ? ' is_active' : ''}`
      const inner = (
        <>
          {item.icon}
          {item.badge && <span className='ep_rail_dot' aria-hidden='true' />}
        </>
      )

      if (item.href) {
        return (
          <Link href={item.href} key={item.key}>
            <a className={className} aria-label={item.label} title={item.label}>
              {inner}
            </a>
          </Link>
        )
      }

      return (
        <button
          type='button'
          key={item.key}
          className={className}
          aria-label={`${item.label} (bientôt disponible)`}
          title={`${item.label} — bientôt`}
          disabled
        >
          {inner}
        </button>
      )
    })}
  </nav>
)

export default Sidebar
