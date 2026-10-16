import {
  LuAward,
  LuBell,
  LuBookOpen,
  LuCalendarCheck,
  LuCalendarClock,
  LuCreditCard,
  LuFileText,
  LuHelpCircle,
  LuLayoutDashboard,
  LuMessageSquare,
  LuMonitor,
  LuPieChart,
  LuUser,
} from 'react-icons/lu'

import { NavGroup } from '@/components/Lv/SpaceShell'

export type ProSection =
  | 'dashboard'
  | 'home'
  | 'notifications'
  | 'messages'
  | 'agenda'
  | 'availability'
  | 'documents'
  | 'billing'
  | 'articles'
  | 'statistics'
  | 'certifications'
  | 'site'
  | 'help'

type Entry = {
  key: ProSection
  label: string
  icon: NavGroup['items'][0]['icon']
}

const GROUPS: { title: string; entries: Entry[] }[] = [
  {
    title: 'Pilotage',
    entries: [
      { key: 'dashboard', label: 'Tableau de bord', icon: LuLayoutDashboard },
      { key: 'agenda', label: 'Rendez-vous', icon: LuCalendarCheck },
      { key: 'availability', label: 'Disponibilités', icon: LuCalendarClock },
      { key: 'billing', label: 'Abonnement et paiements', icon: LuCreditCard },
    ],
  },
  {
    title: 'Mon cabinet',
    entries: [
      { key: 'home', label: 'Mon profil', icon: LuUser },
      { key: 'site', label: 'Ma fiche publique', icon: LuMonitor },
      { key: 'documents', label: 'Documents', icon: LuFileText },
      { key: 'certifications', label: 'Certifications', icon: LuAward },
    ],
  },
  {
    title: 'Visibilité',
    entries: [
      { key: 'messages', label: 'Messages', icon: LuMessageSquare },
      { key: 'notifications', label: 'Notifications', icon: LuBell },
      { key: 'statistics', label: 'Statistiques', icon: LuPieChart },
      { key: 'articles', label: 'Articles', icon: LuBookOpen },
    ],
  },
  {
    title: 'Support',
    entries: [{ key: 'help', label: 'Aide', icon: LuHelpCircle }],
  },
]

export const PRO_SECTIONS: ProSection[] = GROUPS.flatMap((group) =>
  group.entries.map((entry) => entry.key),
)

export const hrefFor = (section: ProSection): string =>
  section === 'dashboard' ? '/espace-pro' : `/espace-pro?section=${section}`

/** The sidebar of the cabinet space, with the current section marked. */
export const cabinetNav = (
  active: ProSection,
  counts: Partial<Record<ProSection, number>> = {},
): NavGroup[] =>
  GROUPS.map((group) => ({
    title: group.title,
    items: group.entries.map((entry) => ({
      href: hrefFor(entry.key),
      label: entry.label,
      icon: entry.icon,
      active: entry.key === active,
      count: counts[entry.key],
    })),
  }))
