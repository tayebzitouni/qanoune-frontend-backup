import Link from 'next/link'
import React from 'react'
import {
  LuAward,
  LuBell,
  LuBookOpen,
  LuCalendarCheck,
  LuCreditCard,
  LuFileText,
  LuHelpCircle,
  LuHome,
  LuMessageSquare,
  LuMonitor,
  LuPieChart,
} from 'react-icons/lu'

export type ProSection =
  | 'home'
  | 'notifications'
  | 'messages'
  | 'agenda'
  | 'documents'
  | 'billing'
  | 'articles'
  | 'statistics'
  | 'certifications'
  | 'site'
  | 'help'

type Item = {
  key: ProSection
  label: string
  icon: React.ReactNode
  /** Short caption under the icon. */
  short: string
  href: string
  badge?: boolean
}

const ITEMS: Item[] = [
  {
    key: 'home',
    short: 'Profil',
    label: 'Mon profil',
    icon: <LuHome />,
    href: '/espace-pro',
  },
  {
    key: 'notifications',
    short: 'Alertes',
    label: 'Notifications',
    icon: <LuBell />,
    href: '/espace-pro?section=notifications',
    badge: true,
  },
  {
    key: 'messages',
    short: 'Messages',
    label: 'Messages',
    icon: <LuMessageSquare />,
    href: '/espace-pro?section=messages',
  },
  {
    key: 'agenda',
    short: 'Agenda',
    label: 'Rendez-vous',
    icon: <LuCalendarCheck />,
    href: '/espace-pro?section=agenda',
  },
  {
    key: 'documents',
    short: 'Documents',
    label: 'Documents',
    icon: <LuFileText />,
    href: '/espace-pro?section=documents',
  },
  {
    key: 'billing',
    short: 'Abonnement',
    label: 'Abonnement et paiements',
    icon: <LuCreditCard />,
    href: '/espace-pro?section=billing',
  },
  {
    key: 'articles',
    short: 'Articles',
    label: 'Articles',
    icon: <LuBookOpen />,
    href: '/espace-pro?section=articles',
  },
  {
    key: 'statistics',
    short: 'Stats',
    label: 'Statistiques',
    icon: <LuPieChart />,
    href: '/espace-pro?section=statistics',
  },
  {
    key: 'certifications',
    short: 'Statut',
    label: 'Certifications',
    icon: <LuAward />,
    href: '/espace-pro?section=certifications',
  },
  {
    key: 'site',
    short: 'Ma fiche',
    label: 'Ma fiche publique',
    icon: <LuMonitor />,
    href: '/espace-pro?section=site',
  },
  {
    key: 'help',
    short: 'Aide',
    label: 'Aide',
    icon: <LuHelpCircle />,
    href: '/espace-pro?section=help',
  },
]

const Sidebar = ({ active = 'home' }: { active?: ProSection }) => (
  <nav className='ep_rail' aria-label="Navigation de l'espace professionnel">
    {ITEMS.map((item) => {
      const className = `ep_rail_item${item.key === active ? ' is_active' : ''}`
      return (
        <Link href={item.href} key={item.key}>
          <a className={className} aria-label={item.label} title={item.label}>
            {item.icon}
            <span className='ep_rail_label'>{item.short}</span>
            {item.badge && <span className='ep_rail_dot' aria-hidden='true' />}
          </a>
        </Link>
      )
    })}
  </nav>
)

export default Sidebar
