import {
  LuAward,
  LuBell,
  LuBookOpen,
  LuCalendarCheck,
  LuCalendarClock,
  LuCreditCard,
  LuFileText,
  LuHelpCircle,
  LuHome,
  LuLayoutDashboard,
  LuMessageSquare,
  LuMonitor,
  LuPieChart,
  LuShieldCheck,
  LuUsers,
} from 'react-icons/lu'

import { NavGroup } from '@/components/Lv/SpaceShell'

export type ProSection =
  | 'dashboard'
  | 'home'
  | 'notifications'
  | 'messages'
  | 'agenda'
  | 'clients'
  | 'availability'
  | 'documents'
  | 'billing'
  | 'articles'
  | 'statistics'
  | 'plans'
  | 'certifications'
  | 'site'
  | 'help'

export type ProEntry = {
  key: ProSection
  label: string
  icon: NavGroup['items'][0]['icon']
}

/**
 * The icon rail of the cabinet space.
 *
 * The first nine are the rail of the Figma design, in its order: the profile
 * home, notifications, messages, the agenda, articles, statistics, the plans,
 * the website and help. The five after the divider are what the space had
 * before and keeps: the dashboard, clients, availability, payments, documents
 * and verification — nothing was dropped to make the rail match.
 */
export const RAIL_MAIN: ProEntry[] = [
  { key: 'home', label: 'Accueil', icon: LuHome },
  { key: 'notifications', label: 'Notifications', icon: LuBell },
  { key: 'messages', label: 'Messages', icon: LuMessageSquare },
  { key: 'agenda', label: 'Rendez-vous', icon: LuCalendarCheck },
  { key: 'articles', label: 'Articles', icon: LuBookOpen },
  { key: 'statistics', label: 'Statistiques', icon: LuPieChart },
  { key: 'plans', label: 'Plans d’adhésion', icon: LuAward },
  { key: 'site', label: 'Site web', icon: LuMonitor },
  { key: 'help', label: 'Aide', icon: LuHelpCircle },
]

export const RAIL_MORE: ProEntry[] = [
  { key: 'dashboard', label: 'Tableau de bord', icon: LuLayoutDashboard },
  { key: 'clients', label: 'Mes clients', icon: LuUsers },
  { key: 'availability', label: 'Disponibilités', icon: LuCalendarClock },
  { key: 'billing', label: 'Paiements', icon: LuCreditCard },
  { key: 'documents', label: 'Documents', icon: LuFileText },
  { key: 'certifications', label: 'Vérification', icon: LuShieldCheck },
]

export const PRO_SECTIONS: ProSection[] = [...RAIL_MAIN, ...RAIL_MORE].map(
  (entry) => entry.key,
)

export const hrefFor = (section: ProSection): string =>
  section === 'home' ? '/espace-pro' : `/espace-pro?section=${section}`

/** The sidebar of the cabinet space, with the current section marked. */
export const cabinetNav = (
  active: ProSection,
  counts: Partial<Record<ProSection, number>> = {},
): NavGroup[] => [
  {
    title: 'Mon cabinet',
    items: [...RAIL_MAIN, ...RAIL_MORE].map((entry) => ({
      href: hrefFor(entry.key),
      label: entry.label,
      icon: entry.icon,
      active: entry.key === active,
      count: counts[entry.key],
    })),
  },
]
