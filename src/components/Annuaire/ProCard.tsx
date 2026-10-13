import Link from 'next/link'
import React from 'react'
import {
  LuBadgeCheck,
  LuClock,
  LuMapPin,
  LuMessageSquare,
} from 'react-icons/lu'

import Specialities from '@/api/enums/specialities.enum'
import { Listing } from '@/api/models/listing'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import { capitalise } from '@/utils'

import ProAvatar from './ProAvatar'

/*
 * Professional card for the annuaire.
 *
 * Ported from the Qanoune Connect export (components/qanoune/pro-card.tsx), but
 * built only on fields the API actually returns. The export's card was designed
 * around data the redesign wished existed — plan.md complains the old cards show
 * "pas de compétences visibles, pas de langues, pas de tarif, pas d'indication
 * « disponible en visio »" — and of those only the skills exist on `Listing`.
 *
 * The verified badge reads `listing.isConfirmed`, which DirectoryService
 * already returns on every row (it even orders the listing by it) — the
 * mapping from the raw API response had just been dropping the field.
 * Languages, years of experience, fee, visio/bookable badges, last-seen line
 * and social links stay absent: unlike isConfirmed, `Listing` has no field for
 * any of them. They need fields on the listing (and, for availability, the
 * per-professional diary that does not exist yet) before they can be shown.
 */

/** Only avocats carry an honorific, as ListItem did. */
const honorificFor = (speciality: Specialities): string =>
  speciality === Specialities.AVOCAT ? 'Maître ' : ''

const initialsOf = (first: string, last: string): string =>
  `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?'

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
    description,
    skills,
    addresses,
    avatar,
    avatarUrl,
    isConfirmed,
    languages,
    yearsExperience,
    lastLoginAt,
  } = listing

  const photo = avatar?.url || avatarUrl
  const address = addresses?.[0]
  const place = [address?.city, address?.country].filter(Boolean).join(', ')
  const shown = skills?.slice(0, 3) ?? []
  const rest = (skills?.length ?? 0) - shown.length

  const fullName = capitalise(
    `${honorificFor(speciality)}${lastName} ${firstName}`,
  )
  const profileUrl = `/annuaire/${id}`
  const messageUrl = `/message/${id}`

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
        </div>
      </div>

      {description && <p className='ann_pro_desc'>{description}</p>}

      {(shown.length > 0 || languages?.length > 0) && (
        <div className='ann_pro_tags'>
          {shown.map((skill) => (
            <span className='ann_tag' key={skill.id ?? skill.displayName}>
              {skill.displayName}
            </span>
          ))}
          {rest > 0 && <span className='ann_tag is_more'>+{rest}</span>}
          {languages?.map((language) => (
            <span className='ann_tag is_lang' key={language}>
              {language}
            </span>
          ))}
        </div>
      )}

      {(typeof yearsExperience === 'number' || lastLoginAt) && (
        <div className='ann_pro_meta'>
          {typeof yearsExperience === 'number' && (
            <span>{yearsExperience} ans d&apos;expérience</span>
          )}
          {lastLoginAt && (
            <span>
              <LuClock /> Dernière connexion :{' '}
              {formatLastConnection(lastLoginAt)}
            </span>
          )}
        </div>
      )}

      {/*
        Two actions, as in the export: the profile is the secondary move and
        writing is the primary one. Both cards on /reservation already read
        this way; before this the annuaire offered only the profile, so the
        two pages disagreed about what a card is for.
      */}
      <div className='ann_pro_foot'>
        <Link href={profileUrl}>
          <a className='qa_btn is_outline is_grow'>Profil</a>
        </Link>
        <Link href={messageUrl}>
          <a className='qa_btn is_primary is_grow'>
            <LuMessageSquare /> Message
          </a>
        </Link>
      </div>
    </article>
  )
}

export default ProCard
