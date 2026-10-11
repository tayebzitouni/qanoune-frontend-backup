import Link from 'next/link'
import React from 'react'
import { LuHeadphones, LuSearch, LuUserPlus, LuVideo } from 'react-icons/lu'

const SHORTCUTS = [
  {
    href: '/annuaire',
    title: 'Chercher',
    text: 'Profession, compétence, pays et ville.',
    Icon: LuSearch,
  },
  {
    href: '/reservation',
    title: 'Consulter',
    text: 'Téléconsultation avec un conseiller Qanoune.',
    Icon: LuVideo,
  },
  {
    href: '/lawasis',
    title: 'LawAssis',
    text: 'Guides juridiques et fiches pratiques.',
    Icon: LuHeadphones,
  },
  {
    href: '/signup',
    title: 'Devenir membre de notre réseau pro',
    text: 'Professionnels du droit et du chiffre.',
    Icon: LuUserPlus,
  },
]

const ShortcutCards = () => (
  <section className='ac_shortcuts' aria-label='Accès rapides'>
    <div className='ac_shortcuts_grid'>
      {SHORTCUTS.map(({ href, title, text, Icon }) => (
        <Link href={href} key={href}>
          <a className='ac_shortcut'>
            <span className='ac_shortcut_icon'>
              <Icon aria-hidden='true' />
            </span>
            <p className='ac_shortcut_title'>{title}</p>
            <p className='ac_shortcut_text'>{text}</p>
          </a>
        </Link>
      ))}
    </div>
  </section>
)

export default ShortcutCards
