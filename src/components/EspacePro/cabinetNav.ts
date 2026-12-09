import {
  LuAward,
  LuBell,
  LuBookOpen,
  LuCalendarCheck,
  LuCalendarDays,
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
  | 'events'
  | 'clients'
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
 * the website and help, plus the documents, kept near the top. The four after
 * the divider are what the space had before and keeps: the dashboard, clients,
 * payments and verification. The weekly hours are edited from the Horaires card.
 */
export const RAIL_MAIN: ProEntry[] = [
  { key: 'home', label: 'Accueil', icon: LuHome },
  // The documents are what the team checks first: near the top.
  { key: 'documents', label: 'Documents', icon: LuFileText },
  { key: 'notifications', label: 'Notifications', icon: LuBell },
  { key: 'messages', label: 'Messages', icon: LuMessageSquare },
  {
    key: 'agenda',
    label: 'Agenda pour gérer les prises de rdv avec le public',
    icon: LuCalendarCheck,
  },
  { key: 'events', label: 'Événements', icon: LuCalendarDays },
  { key: 'articles', label: 'Articles', icon: LuBookOpen },
  { key: 'statistics', label: 'Statistiques', icon: LuPieChart },
  { key: 'plans', label: 'Plans d’adhésion', icon: LuAward },
  { key: 'site', label: 'Site web', icon: LuMonitor },
  { key: 'help', label: 'Aide', icon: LuHelpCircle },
]

export const RAIL_MORE: ProEntry[] = [
  {
    key: 'dashboard',
    label: 'Synthèse des services',
    icon: LuLayoutDashboard,
  },
  {
    key: 'clients',
    label: 'CRM (gestion des données clients et rdv)',
    icon: LuUsers,
  },
  { key: 'billing', label: 'Paiements', icon: LuCreditCard },
  { key: 'certifications', label: 'Statut vérifié', icon: LuShieldCheck },
]

export const PRO_SECTIONS: ProSection[] = [...RAIL_MAIN, ...RAIL_MORE].map(
  (entry) => entry.key,
)

export const hrefFor = (section: ProSection): string =>
  section === 'home' ? '/espace-pro' : `/espace-pro?section=${section}`

/** The name shown in the menu, so a closed page can name itself. */
export const sectionLabel = (section: ProSection): string =>
  [...RAIL_MAIN, ...RAIL_MORE].find((entry) => entry.key === section)?.label ??
  'Cette fonctionnalité'

/**
 * What an Access cabinet may open. Plus and Suits open the whole space.
 * The first page (their information), the plan change, the messages, the
 * documents, the articles and the help stay available; everything else asks
 * for Plus.
 */
export const ACCESS_OPEN_SECTIONS: ProSection[] = [
  'home',
  'plans',
  'messages',
  'documents',
  'articles',
  'help',
]

const FULL_SPACE = new Set(['plan-oustad', 'plan-suits'])

/** True when this plan must not open the section. Plus and Suits never lock. */
export const sectionClosed = (
  plan: string | null | undefined,
  section: ProSection,
): boolean =>
  !FULL_SPACE.has(plan ?? '') && !ACCESS_OPEN_SECTIONS.includes(section)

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
