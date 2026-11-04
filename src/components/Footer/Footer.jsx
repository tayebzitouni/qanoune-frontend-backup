import Link from 'next/link'
import React from 'react'
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa'
import { LuMail, LuMapPin } from 'react-icons/lu'

import { flagSrc } from '@/components/Qanoune/countryFlag'
import { openCookiePreferences } from '@/lib/cookies'

import { LEGAL_FOOTER_LINKS } from '../Legal/links'

/*
 * Site footer, from the Qanoune Connect design (components/qanoune/site-footer.tsx).
 *
 * Every link points at a route that exists here. The design's /documentation,
 * /contractek, /orientation, /adhesion, /presentation, /cgu, /cgv and
 * /mentions-legales do not, so each one goes to its closest real equivalent
 * (or is left out where there is none). The legal PDF is the one the previous
 * footer already linked.
 */

const PLATFORM_LINKS = [
  { href: '/annuaire', label: 'Annuaire des professionnels' },
  { href: '/service', label: 'E-services et tarifs' },
  { href: '/lawasis', label: 'LawAsis — guides juridiques' },
  { href: '/orientation', label: 'E-Orientation par matching' },
  { href: '/adhesion', label: 'Plans d’adhésion cabinets' },
  { href: '/presentation', label: 'Qui sommes-nous' },
  { href: '/faq', label: 'FAQ' },
  { href: '/reservation', label: 'Réserver une téléconsultation' },
]

const COUNTRIES = [
  { name: 'France' },
  { name: 'Belgique' },
  { name: 'Algérie' },
  { name: 'Tunisie' },
  { name: 'Maroc' },
]

const SOCIALS = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/Qanounecom-France-106050975003474',
    Icon: FaFacebook,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/qanoune/',
    Icon: FaLinkedin,
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/channel/UCQBWISaO81ohuF9U6mI0ULQ',
    Icon: FaYoutube,
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/qanoune_com/',
    Icon: FaInstagram,
  },
]

const Footer = () => {
  return (
    <footer className='qa_ftr'>
      <div className='qa_ftr_inner'>
        <div className='qa_ftr_grid'>
          <div>
            <Link href='/'>
              <a className='qa_ftr_brand' aria-label='Qanoune.com'>
                <img src='/img/logo_qa_white.svg' alt='Qanoune.com' />
              </a>
            </Link>
            <p className='qa_ftr_tagline'>
              Le cabinet juridique et comptable digital de la zone Euro-Maghreb.
              Toutes vos démarches 100&nbsp;% en ligne, sans vous déplacer.
            </p>
          </div>

          <div>
            <p className='qa_ftr_title'>Services</p>
            <ul className='qa_ftr_list'>
              {PLATFORM_LINKS.map(({ href, label }) => (
                <li key={label}>
                  <Link href={href}>
                    <a>{label}</a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className='qa_ftr_title'>Zones couvertes</p>
            <ul className='qa_ftr_list is_flags'>
              {COUNTRIES.map(({ name }) => (
                <li key={name}>
                  <img
                    className='qa_ftr_flag'
                    src={flagSrc(name)}
                    alt={`Drapeau ${name}`}
                    title={name}
                    loading='lazy'
                  />
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className='qa_ftr_contact'>
            <p className='qa_ftr_heading'>Nous contacter</p>
            <ul className='qa_ftr_contact_list'>
              <li>
                <FaWhatsapp aria-hidden='true' />
                <a
                  href='https://wa.me/33638050287'
                  target='_blank'
                  rel='noreferrer'
                >
                  +33 (0) 6 38 05 02 87
                </a>
              </li>
              <li>
                <LuMail aria-hidden='true' />
                <a href='mailto:contact@qanoune.com'>contact@qanoune.com</a>
              </li>
              <li>
                <LuMapPin aria-hidden='true' />
                <span>EURO_Maghreb</span>
              </li>
            </ul>
            <p className='qa_ftr_heading'>Réseaux Sociaux</p>
            <div className='qa_ftr_social'>
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target='_blank'
                  rel='noreferrer'
                  aria-label={label}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className='qa_ftr_bottom'>
          <div className='qa_ftr_copy'>
            <p>
              © {new Date().getFullYear()} Qanoune.com — Tous droits réservés.
            </p>
            <p>
              Design, nom, logo, logiciel et code source sont protégés et
              déposés à l’INPI comme à l’étranger. Toute reproduction,
              contrefaçon ou violation des droits de propriété intellectuelle
              est passible de poursuites judiciaires, en France et à
              l’international.
            </p>
          </div>
          <p className='qa_ftr_legal'>
            {LEGAL_FOOTER_LINKS.map(({ href, label }) => (
              <React.Fragment key={href}>
                <Link href={href}>
                  <a>{label}</a>
                </Link>
                <span aria-hidden='true'>·</span>
              </React.Fragment>
            ))}
            <button type='button' onClick={openCookiePreferences}>
              Gérer les cookies
            </button>
          </p>
        </div>
      </div>
    </footer>
  )
}
export default Footer
