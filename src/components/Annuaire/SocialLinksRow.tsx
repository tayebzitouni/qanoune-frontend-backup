import React from 'react'
import { FaTiktok } from 'react-icons/fa'
import {
  LuFacebook,
  LuGlobe,
  LuInstagram,
  LuLinkedin,
  LuTwitter,
  LuYoutube,
} from 'react-icons/lu'

import {
  SOCIAL_LABELS,
  SOCIAL_NETWORKS,
  SocialLinks,
  SocialNetwork,
} from '@/api/models/socialLinks'

/*
 * The round link buttons of a card or of a public page: the website, then each
 * social network the cabinet filled in. As in the Lovable card, they are quiet
 * outlined circles that take the indigo on hover. The API only sends a website
 * for the Plus and Suits plans, so nothing here has to know about plans.
 */

const ICONS: Record<SocialNetwork, React.ReactNode> = {
  twitter: <LuTwitter />,
  linkedin: <LuLinkedin />,
  facebook: <LuFacebook />,
  instagram: <LuInstagram />,
  tiktok: <FaTiktok />,
  youtube: <LuYoutube />,
}

type Props = {
  website?: string
  socialLinks?: SocialLinks
  className?: string
}

const SocialLinksRow = ({ website, socialLinks, className }: Props) => {
  const networks = SOCIAL_NETWORKS.filter((network) => socialLinks?.[network])
  if (!website && networks.length === 0) return null

  return (
    <div className={className ?? 'ann_pro_social'}>
      {website && (
        <a
          href={website}
          target='_blank'
          rel='noreferrer noopener'
          aria-label='Site web'
          title='Site web'
        >
          <LuGlobe />
        </a>
      )}
      {networks.map((network) => (
        <a
          key={network}
          href={socialLinks?.[network]}
          target='_blank'
          rel='noreferrer noopener'
          aria-label={SOCIAL_LABELS[network]}
          title={SOCIAL_LABELS[network]}
        >
          {ICONS[network]}
        </a>
      ))}
    </div>
  )
}

export default SocialLinksRow
