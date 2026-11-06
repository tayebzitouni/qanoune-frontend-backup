import Link from 'next/link'
import React, { useEffect, useState } from 'react'
import {
  LuBadgeCheck,
  LuBriefcase,
  LuClock,
  LuMapPin,
  LuMessageSquare,
  LuPhone,
} from 'react-icons/lu'

import EngagementAPI from '@/api/engagement.api'
import Specialities from '@/api/enums/specialities.enum'
import { languagesOnCard } from '@/api/models/languages'
import { Listing } from '@/api/models/listing'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import { capitalise } from '@/utils'

import { canMessage, messageHref } from './messaging'
import ProAvatar from './ProAvatar'
import SocialLinksRow from './SocialLinksRow'

/*
 * Professional card for the annuaire, laid out like the Lovable card
 * (components/qanoune/pro-card.tsx): the avatar with its flag, then in one column
 * the name, the profession, the place, the competences and the languages; under
 * a divider the experience, the last connection, the phone, the links and the
 * two buttons. There is no description paragraph on the card — it is on the
 * professional's page. At most three languages are printed here; the page
 * lists every language the cabinet chose.
 *
 * It is built only on fields the API actually returns. The verified badge reads
 * `listing.isConfirmed`; the phone and the website come from the cabinet's
 * "Présence digitale" and the API only sends them for the Plus and Suits plans,
 * so the card prints whatever it receives. It shows at most three competences
 * (six on Suits) — the ones the cabinet put forward; the rest are on its page.
 */

/** Only avocats carry an honorific, as ListItem did. */
const honorificFor = (speciality: Specialities): string =>
  speciality === Specialities.AVOCAT ? 'Maître ' : ''

const initialsOf = (first: string, last: string): string =>
  `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?'

/** "12 oct. 2026": the same text on the server and in the browser. */
const formatLastConnection = (value: string): string => {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value

  // SSR runs in the server timezone while visitors can be elsewhere. An
  // explicit platform timezone keeps the HTML identical during hydration.
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(parsed)
}

const dayStart = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

/**
 * "aujourd'hui à 08:15", "hier à 14:45", "mardi à 14:45", then the date: how
 * Lovable words it. It depends on the visitor's clock and zone, so it is only
 * computed in the browser, after the first render.
 */
export const relativeLastConnection = (
  value: string,
  now: Date = new Date(),
): string => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const time = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
  const days = Math.round((dayStart(now) - dayStart(date)) / 86400000)
  if (days === 0) return `aujourd'hui à ${time}`
  if (days === 1) return `hier à ${time}`
  if (days > 1 && days < 7) {
    const weekday = new Intl.DateTimeFormat('fr-FR', {
      weekday: 'long',
    }).format(date)
    return `${weekday} à ${time}`
  }
  return formatLastConnection(value)
}

type Props = {
  listing: Listing
  layout?: 'grid' | 'list'
}

const ProCard = ({ listing, layout = 'grid' }: Props) => {
  const {
    id,
    firstName,
    lastName,
    speciality,
    skills,
    addresses,
    avatar,
    avatarUrl,
    isConfirmed,
    languages,
    yearsExperience,
    lastLoginAt,
    phoneNumber,
    website,
    socialLinks,
    acceptsLegalAid,
    plan,
  } = listing

  const photo = avatar?.url || avatarUrl
  const address = addresses?.[0]
  const place = [address?.city, address?.country].filter(Boolean).join(', ')
  // The API already limits the list to what the plan allows (3, or 6 on Suits).
  const shown = skills ?? []
  const shownLanguages = languagesOnCard(languages ?? [])

  const [lastConnection, setLastConnection] = useState(() =>
    lastLoginAt ? formatLastConnection(lastLoginAt) : '',
  )
  useEffect(() => {
    if (lastLoginAt) setLastConnection(relativeLastConnection(lastLoginAt))
  }, [lastLoginAt])

  // First name first, as the Lovable card prints it ("Maître Nabil Sahoui").
  const fullName = capitalise(
    `${honorificFor(speciality)}${firstName} ${lastName}`,
  )
  const profileUrl = `/annuaire/${id}`
  const messageUrl = messageHref(id)
  // The messaging belongs to Access Plus and Suits: an Access cabinet has none.
  const hasMessaging = canMessage(plan)

  return (
    <article className={`ann_pro${layout === 'list' ? ' is_list' : ''}`}>
      <div className='ann_pro_head'>
        <span className='ann_pro_avatar_wrap'>
          <ProAvatar
            className='ann_pro_avatar'
            photo={photo}
            initials={initialsOf(firstName, lastName)}
            alt={fullName}
          />
          {address?.country && (
            <span className='ann_pro_flag' title={address.country}>
              <img
                src={flagSrc(address.country)}
                alt={`Drapeau ${address.country}`}
                loading='lazy'
              />
            </span>
          )}
        </span>

        <div className='ann_pro_ident'>
          <h3 className='ann_pro_name'>
            <span className='ann_pro_name_text'>{fullName}</span>
            {isConfirmed && (
              <span className='ann_pro_badge' title='Professionnel vérifié'>
                <LuBadgeCheck /> Vérifié
              </span>
            )}
          </h3>
          <p className='ann_pro_profession'>{capitalise(speciality)}</p>
          {place && (
            <p className='ann_pro_place'>
              <LuMapPin />
              <span>{place}</span>
            </p>
          )}

          {(shown.length > 0 || acceptsLegalAid) && (
            <div className='ann_pro_tags'>
              {shown.map((skill) => (
                <span className='ann_tag' key={skill.id ?? skill.displayName}>
                  {skill.displayName}
                </span>
              ))}
              {acceptsLegalAid && (
                <span className='ann_tag is_legal'>Aide juridictionnelle</span>
              )}
            </div>
          )}

          {shownLanguages.length > 0 && (
            <div className='ann_pro_tags'>
              {shownLanguages.map((language) => (
                <span className='ann_tag is_lang' key={language}>
                  {language}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className='ann_pro_bottom'>
        {typeof yearsExperience === 'number' && (
          <div className='ann_pro_row'>
            <span className='ann_pro_exp'>
              <LuBriefcase /> {yearsExperience} ans d&apos;expérience
            </span>
          </div>
        )}

        {lastConnection && (
          <p className='ann_pro_last'>
            <LuClock /> Dernière connexion&nbsp;: {lastConnection}
          </p>
        )}

        {phoneNumber && (
          <a
            className='ann_pro_phone'
            href={`tel:${phoneNumber.replace(/\s/g, '')}`}
            onClick={() => EngagementAPI.recordPhoneClick(id)}
          >
            <LuPhone /> {phoneNumber}
          </a>
        )}

        <SocialLinksRow website={website} socialLinks={socialLinks} />

        {/*
          Two actions, as in the export: the profile is the secondary move and
          writing is the primary one. Both cards on /reservation already read
          this way.
        */}
        <div className='ann_pro_foot'>
          <Link href={profileUrl}>
            <a className='qa_btn is_outline is_grow'>Profil</a>
          </Link>
          {hasMessaging && (
            <Link href={messageUrl}>
              <a className='qa_btn is_primary is_grow'>
                <LuMessageSquare /> Message
              </a>
            </Link>
          )}
        </div>
      </div>
    </article>
  )
}

export default ProCard
