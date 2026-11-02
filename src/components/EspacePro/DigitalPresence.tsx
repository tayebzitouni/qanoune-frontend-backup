import Link from 'next/link'
import React from 'react'
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaTwitter,
  FaYoutube,
} from 'react-icons/fa'

import {
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  SOCIAL_PLACEHOLDERS,
  SocialNetwork,
} from '@/api/models/socialLinks'
import { hrefFor } from '@/components/EspacePro/cabinetNav'
import { INPUT, cx } from '@/components/Lv/ui'

/*
 * "Présence digitale", as the Figma profile draws it: the website on the left
 * (with the "Besoin d'un site web ?" offer under it) and one row per social
 * network on the right, each with its round brand badge. Read-only until the
 * card's pencil is pressed, like the cards above it.
 *
 * The phone number, the website and the social links are public on the Suits plan
 * only; every other cabinet is reached through the Qanoune messaging. The notes
 * say so.
 */

const BADGES: Record<SocialNetwork, { icon: React.ReactNode; bg: string }> = {
  twitter: { icon: <FaTwitter />, bg: 'bg-[#1d9bf0]' },
  linkedin: { icon: <FaLinkedinIn />, bg: 'bg-[#0a66c2]' },
  facebook: { icon: <FaFacebookF />, bg: 'bg-[#3b5998]' },
  instagram: {
    icon: <FaInstagram />,
    bg: 'bg-[linear-gradient(45deg,#f09433,#dc2743,#bc1888)]',
  },
  tiktok: { icon: <FaTiktok />, bg: 'bg-black' },
  youtube: { icon: <FaYoutube />, bg: 'bg-[#ff0000]' },
}

const Badge = ({ network }: { network: SocialNetwork }) => (
  <span
    className={cx(
      'grid size-8 shrink-0 place-items-center rounded-full text-[0.9rem] text-white',
      BADGES[network].bg,
    )}
    title={SOCIAL_LABELS[network]}
  >
    {BADGES[network].icon}
    <span className='sr-only'>{SOCIAL_LABELS[network]}</span>
  </span>
)

type Props = {
  website: string
  socialLinks: Record<SocialNetwork, string>
  readOnly: boolean
  onWebsite: (value: string) => void
  onLink: (network: SocialNetwork, value: string) => void
}

const Heading = ({ children }: { children: React.ReactNode }) => (
  <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground'>
    {children}
  </p>
)

const DigitalPresence = ({
  website,
  socialLinks,
  readOnly,
  onWebsite,
  onLink,
}: Props) => (
  <div className='grid gap-6 md:grid-cols-2 md:gap-0'>
    <div className='md:pr-8'>
      <Heading>Lien du site web</Heading>
      {readOnly ? (
        website ? (
          <a
            href={website}
            target='_blank'
            rel='noreferrer noopener'
            className='break-all text-sm text-primary hover:underline'
          >
            {website}
          </a>
        ) : (
          <p className='text-sm'>—</p>
        )
      ) : (
        <input
          className={INPUT}
          type='url'
          inputMode='url'
          placeholder='ex : www.juridique.fr'
          aria-label='Lien du site web'
          value={website}
          onChange={(event) => onWebsite(event.target.value)}
        />
      )}
      <p className='mt-1.5 text-xs text-[#f29100]'>
        Le site web ne s’affiche au public que dans le plan Suits.
      </p>

      <p className='mb-2 mt-6 text-sm font-semibold text-primary-deep'>
        Besoin d’un site web ?
      </p>
      <Link href={hrefFor('site')}>
        <a className='flex h-24 w-full max-w-xs items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-[#e82499] to-[#2a0ac3] pr-4 text-white'>
          <img
            src='/img/espace-pro/site-illustration.png'
            alt=''
            aria-hidden='true'
            className='h-full w-28 shrink-0 object-cover object-left'
          />
          <span className='text-base font-semibold leading-tight'>
            Découvrez nos offres
          </span>
        </a>
      </Link>
    </div>

    <div className='md:border-l md:border-border md:pl-8'>
      <Heading>Lien social média</Heading>
      <p className='-mt-1 mb-3 text-xs text-[#f29100]'>
        Les liens des réseaux ne s’affichent au public que dans le plan Suits.
      </p>
      <ul className='space-y-3'>
        {SOCIAL_NETWORKS.map((network) => (
          <li key={network} className='flex items-center gap-3'>
            <Badge network={network} />
            {readOnly ? (
              socialLinks[network] ? (
                <a
                  href={socialLinks[network]}
                  target='_blank'
                  rel='noreferrer noopener'
                  className='min-w-0 break-all text-sm text-primary hover:underline'
                >
                  {socialLinks[network]}
                </a>
              ) : (
                <span className='text-sm text-muted-foreground'>—</span>
              )
            ) : (
              <input
                className={INPUT}
                type='url'
                inputMode='url'
                placeholder={SOCIAL_PLACEHOLDERS[network]}
                aria-label={`Lien ${SOCIAL_LABELS[network]}`}
                value={socialLinks[network]}
                onChange={(event) => onLink(network, event.target.value)}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  </div>
)

export default DigitalPresence
