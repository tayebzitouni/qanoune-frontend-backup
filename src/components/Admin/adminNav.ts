import {
  LuBadgeCheck,
  LuBell,
  LuBookOpen,
  LuCalendarClock,
  LuCalendarDays,
  LuCreditCard,
  LuCrown,
  LuFileText,
  LuFolderOpen,
  LuHeartHandshake,
  LuHistory,
  LuLayoutDashboard,
  LuMail,
  LuMailX,
  LuMegaphone,
  LuMessagesSquare,
  LuPackage,
  LuReceipt,
  LuRotateCcw,
  LuScale,
  LuSend,
  LuUsers,
} from 'react-icons/lu'

import type { NavGroup } from '@/components/Lv/SpaceShell'

/**
 * The pages of the back-office, and what a team member needs to be given to open
 * each one. `module` is the key the administrator ticks on the team page (and
 * that the API checks on every request); `null` pages are open to every member
 * (their own notifications), and `'admin'` pages — the team itself — are never
 * grantable.
 */
export type NavItem = Omit<NavGroup['items'][number], 'active'> & {
  module: string | null | 'admin'
}

export interface NavSection {
  title: string
  items: NavItem[]
}

export const NAV: NavSection[] = [
  {
    title: 'Pilotage',
    items: [
      {
        href: '/admin',
        label: 'Vue d’ensemble',
        icon: LuLayoutDashboard,
        module: 'apercu',
      },
      {
        href: '/admin/paiements',
        label: 'Paiements',
        icon: LuCreditCard,
        module: 'paiements',
      },
      {
        href: '/admin/recus',
        label: 'Informations des reçus',
        icon: LuReceipt,
        module: 'recus',
      },
      {
        href: '/admin/remboursements',
        label: 'Remboursements',
        icon: LuRotateCcw,
        module: 'remboursements',
      },
      {
        href: '/admin/notifications',
        label: 'Notifications',
        icon: LuBell,
        module: null,
      },
      {
        href: '/admin/journal',
        label: 'Journal d’activité',
        icon: LuHistory,
        module: 'journal',
      },
    ],
  },
  {
    title: 'Personnes',
    items: [
      {
        href: '/admin/cabinets',
        label: 'Cabinets',
        icon: LuScale,
        module: 'personnes',
      },
      {
        href: '/admin/suits',
        label: 'Demandes Suits',
        icon: LuCrown,
        module: 'suits',
      },
      {
        href: '/admin/clients',
        label: 'Clients',
        icon: LuUsers,
        module: 'personnes',
      },
      {
        href: '/admin/documents',
        label: 'Documents',
        icon: LuFolderOpen,
        module: 'documents',
      },
    ],
  },
  {
    title: 'Catalogue et agenda',
    items: [
      {
        href: '/admin/offres',
        label: 'Offres',
        icon: LuPackage,
        module: 'offres',
      },
      {
        href: '/admin/abonnements',
        label: 'Abonnements',
        icon: LuBadgeCheck,
        module: 'abonnements',
      },
      {
        href: '/admin/rendez-vous',
        label: 'Rendez-vous',
        icon: LuCalendarDays,
        module: 'rendez-vous',
      },
    ],
  },
  {
    title: 'Équipe',
    items: [
      {
        href: '/admin/equipe',
        label: 'Membres et historique',
        icon: LuUsers,
        module: 'admin',
      },
      {
        href: '/admin/horaires',
        label: 'Horaires de l’équipe',
        icon: LuCalendarClock,
        module: 'admin',
      },
    ],
  },
  {
    title: 'Contenus',
    items: [
      {
        href: '/admin/guides',
        label: 'Guides',
        icon: LuBookOpen,
        module: 'guides',
      },
      {
        href: '/admin/evenements',
        label: 'Webinaires & vidéos',
        icon: LuMegaphone,
        module: 'evenements',
      },
      {
        href: '/admin/partenaires',
        label: 'Partenaires',
        icon: LuHeartHandshake,
        module: 'partenaires',
      },
      {
        href: '/admin/pages-legales',
        label: 'Pages légales',
        icon: LuFileText,
        module: 'pages-legales',
      },
    ],
  },
  {
    title: 'Communication',
    items: [
      {
        href: '/admin/campagnes',
        label: 'Campagnes e-mail',
        icon: LuSend,
        module: 'campagnes',
      },
      {
        href: '/admin/desabonnements',
        label: 'Désabonnements',
        icon: LuMailX,
        module: 'campagnes',
      },
    ],
  },
  {
    title: 'Support',
    items: [
      {
        href: '/admin/messagerie',
        label: 'Messagerie client ↔ cabinet',
        icon: LuMessagesSquare,
        module: 'messages',
      },
      {
        href: '/admin/messages',
        label: 'Demandes de contact',
        icon: LuMail,
        module: 'messages',
      },
    ],
  },
]

export const isActive = (href: string, pathname: string): boolean =>
  href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

/** The page's entry in the navigation: the longest matching address. */
export const itemFor = (pathname: string): NavItem | undefined =>
  NAV.flatMap((section) => section.items)
    .filter((item) => isActive(item.href, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]

/**
 * The navigation a person sees. An administrator sees everything; a team member
 * only the pages they were given (plus those open to everyone), and never the
 * team's own pages.
 */
export const navFor = (
  permissions: string[] | 'all',
  pathname: string,
): NavGroup[] =>
  NAV.map((section) => ({
    title: section.title,
    items: section.items
      .filter(
        (item) =>
          permissions === 'all' ||
          item.module === null ||
          (item.module !== 'admin' && permissions.includes(item.module)),
      )
      .map((item) => ({
        href: item.href,
        label: item.label,
        icon: item.icon,
        active: isActive(item.href, pathname),
      })),
  })).filter((section) => section.items.length > 0)

/** Whether this person may open this page. */
export const mayOpen = (
  permissions: string[] | 'all',
  pathname: string,
): boolean => {
  if (permissions === 'all') return true
  const item = itemFor(pathname)
  if (!item) return false
  if (item.module === null) return true
  return item.module !== 'admin' && permissions.includes(item.module)
}
