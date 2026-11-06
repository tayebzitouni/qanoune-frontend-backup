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
import { INPUT, cx } from '@/components/Lv/ui'

/*
 * "Présence digitale", as the Figma profile draws it: the website on the left
 * and one row per social network on the right, each with its round brand
 * badge. The website-creation offer is not on sale yet, so it stays hidden.
 * Read-only until the card's pencil is pressed, like the cards above it.
 *
 * The phone number stays noted as Suits-only. The website and social notes
 * were removed from this card.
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
    </div>

    <div className='md:border-l md:border-border md:pl-8'>
      <Heading>Lien social média</Heading>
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
