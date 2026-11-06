import Head from 'next/head'
import Link from 'next/link'
import { GetServerSideProps } from 'next/types'
import React, { useEffect } from 'react'
import {
  LuBriefcase,
  LuMail,
  LuMapPin,
  LuMessageSquare,
  LuPhone,
} from 'react-icons/lu'

import api from '@/api'
import EngagementAPI from '@/api/engagement.api'
import Specialities from '@/api/enums/specialities.enum'
import { Address } from '@/api/models/address'
import { Listing } from '@/api/models/listing'
import {
  findDemo,
  isDemoId,
  isDemoMode,
} from '@/components/Annuaire/demoProfessionals'
import { canMessage, messageHref } from '@/components/Annuaire/messaging'
import ProAvatar from '@/components/Annuaire/ProAvatar'
import SocialLinksRow from '@/components/Annuaire/SocialLinksRow'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'
import { useSession } from '@/components/session/SessionProvider'
import { capitalise } from '@/utils'

/*
 * Professional profile.
 *
 * Design ported from the Qanoune Connect export (routes/annuaire.$id.tsx),
 * replacing the breadcrumb + two-column DirectoryPage layout.
 *
 * Built on the fields `mapListing` actually returns. The export's profile also
 * showed a verified badge, years of experience and a bar-association line.
 * Languages do exist on a listing: the card prints three, and this page prints
 * every one the cabinet chose.
 *
 * The export's sticky aside was an agenda of bookable slots. Booking from a
 * professional's page is deliberately disabled (Booking/config.ts: no
 * professional can publish availability or tariffs yet), so putting slots here
 * would offer appointments nothing could honour. It is a contact card instead,
 * pointing at the E-Consultation for anyone who needs orienting.
 */

const honorificFor = (speciality: Specialities): string =>
  speciality === Specialities.AVOCAT ? 'Maître ' : ''

const initialsOf = (first: string, last: string): string =>
  `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase() || '?'

const addressLine = (a: Address): string =>
  [a.street, a.city, a.postCode, a.country].filter(Boolean).join(', ')

/**
 * The header line, without the country.
 *
 * The country is shown beside it with its flag, as in the export. Including it
 * in both rendered it twice — "…59537-6599, FRA" followed by "FRA".
 */
const headerAddressLine = (a: Address): string =>
  [a.street, a.city, a.postCode].filter(Boolean).join(', ')

type Props = {
  listing: Listing
  url: string
}

const Page = ({ listing, url }: Props) => {
  const {
    firstName,
    lastName,
    speciality,
    description,
    skills,
    addresses,
    avatar,
    avatarUrl,
    email,
    phoneNumber,
    website,
    socialLinks,
    plan,
    languages,
  } = listing

  // The messaging belongs to Access Plus and Suits; an Access cabinet has none.
  const hasMessaging = canMessage(plan)

  // The cabinet's statistics: this page was opened (once per browser session, and
  // not by the cabinet itself, and not for a demo profile).
  const { session } = useSession()
  const ownId = session?.accountId ?? null
  useEffect(() => {
    if (isDemoId(listing.id)) return
    EngagementAPI.recordVisit(listing.id, ownId)
  }, [listing.id, ownId])
  const photo = avatar?.url || avatarUrl
  const fullName = capitalise(
    `${honorificFor(speciality)}${lastName} ${firstName}`,
  )
  const primary = addresses?.[0]
  const country = primary?.country
  // Direct contact exists only for a Suits cabinet; the API sends nothing otherwise.
  const direct = Boolean(
    email ||
      phoneNumber ||
      website ||
      Object.values(socialLinks ?? {}).some(Boolean),
  )

  const title = `${fullName} — ${capitalise(speciality)}${
    primary?.city ? ` à ${primary.city}` : ''
  } | Qanoune`
  const metaDescription = [
    `${capitalise(speciality)}${primary?.city ? ` à ${primary.city}` : ''}`,
    skills?.length ? skills.map((s) => s.displayName).join(', ') : '',
    'Mise en relation via Qanoune.',
  ]
    .filter(Boolean)
    .join('. ')

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name='description' content={metaDescription} />
        <meta property='og:title' content={title} />
        <meta property='og:description' content={metaDescription} />
        <meta property='og:type' content='profile' />
        <meta property='twitter:url' content={url} />
        <meta property='og:url' content={url} />
        {photo && <meta property='og:image' content={photo} />}
        {photo && <meta property='twitter:image' content={photo} />}
      </Head>

      <div className='ann_page'>
        <section className='ann_profile_strip'>
          <div className='ann_wide'>
            <Link href='/annuaire'>
              <a className='ann_back'>← Retour à l&apos;annuaire</a>
            </Link>
          </div>
        </section>

        <div className='ann_profile'>
          <div className='ann_profile_grid'>
            <div className='ann_profile_main'>
              <div className='ann_card'>
                <div className='ann_profile_head'>
                  <ProAvatar
                    className='ann_profile_avatar'
                    photo={photo}
                    initials={initialsOf(firstName, lastName)}
                    alt={fullName}
                  />

                  <div className='ann_profile_ident'>
                    <h1>{fullName}</h1>
                    <p className='ann_profile_speciality'>
                      {capitalise(speciality)}
                    </p>

                    <div className='ann_profile_meta'>
                      {primary && headerAddressLine(primary) && (
                        <span>
                          <LuMapPin /> {headerAddressLine(primary)}
                        </span>
                      )}
                      {country && (
                        <span>
                          <img
                            src={flagSrc(country)}
                            alt={`Drapeau ${country}`}
                            loading='lazy'
                          />
                          {country}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {description && (
                <section className='ann_card'>
                  <h2>À propos</h2>
                  <div className='ann_card_body'>
                    <p>{description}</p>
                  </div>
                </section>
              )}

              {languages && languages.length > 0 && (
                <section className='ann_card'>
                  <h2>Langues parlées</h2>
                  <div className='ann_card_body'>
                    <div className='ann_badges'>
                      {languages.map((language) => (
                        <span className='ann_badge' key={language}>
                          {language}
                        </span>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {skills?.length > 0 && (
                <section className='ann_card'>
                  <h2>Domaines d&apos;intervention</h2>
                  <div className='ann_card_body'>
                    <div className='ann_badges'>
                      {skills.map((skill) => (
                        <span
                          className='ann_badge'
                          key={skill.id ?? skill.displayName}
                        >
                          {skill.displayName}
                        </span>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* Several addresses are possible — a cabinet plus a branch. */}
              {addresses?.length > 1 && (
                <section className='ann_card'>
                  <h2>Adresses</h2>
                  <div className='ann_card_body'>
                    <ul className='ann_addresses'>
                      {addresses.map((a) => (
                        <li key={a.id ?? addressLine(a)}>
                          <LuMapPin />
                          <span>{addressLine(a)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )}
            </div>

            <aside className='ann_profile_aside'>
              <div className='ann_contact'>
                <p className='ann_contact_title'>
                  <LuBriefcase /> Contacter ce professionnel
                </p>
                <p className='ann_contact_note'>
                  {hasMessaging
                    ? direct
                      ? 'Écrivez par la messagerie Qanoune, ou contactez le cabinet directement.'
                      : 'Écrivez à ce cabinet par la messagerie Qanoune : il vous répondra directement sur la plateforme.'
                    : direct
                      ? 'Contactez le cabinet directement.'
                      : 'Ce cabinet ne reçoit pas de messages par Qanoune. Une E-Consultation vous met en relation avec le bon professionnel.'}
                </p>

                <div className='ann_contact_actions'>
                  {/*
                    The primary action, and the only one Qanoune can keep a
                    record of. The mailto below hands the visitor's own mail
                    client the job and leaves us nothing to point at when
                    somebody says nobody answered. Only Access Plus and Suits
                    cabinets have it.
                  */}
                  {hasMessaging && (
                    <Link href={messageHref(listing.id)}>
                      <a className='qa_btn is_primary is_full'>
                        <LuMessageSquare /> Écrire un message
                      </a>
                    </Link>
                  )}
                  {email && (
                    <a
                      className='qa_btn is_outline is_full'
                      href={`mailto:${email}`}
                    >
                      <LuMail /> Envoyer un e-mail
                    </a>
                  )}
                  {phoneNumber && (
                    <a
                      className='qa_btn is_outline is_full'
                      href={`tel:${phoneNumber.replace(/\s/g, '')}`}
                      onClick={() => {
                        if (!isDemoId(listing.id)) {
                          EngagementAPI.recordPhoneClick(listing.id, ownId)
                        }
                      }}
                    >
                      <LuPhone /> {phoneNumber}
                    </a>
                  )}
                </div>

                {/* The website and the networks are only sent for the Suits plan. */}
                <SocialLinksRow
                  className='ann_pro_social ann_contact_social'
                  website={website}
                  socialLinks={socialLinks}
                />

                <hr className='ann_contact_sep' />

                <p className='ann_contact_title'>
                  <LuMessageSquare /> Vous ne savez pas à qui vous adresser ?
                </p>
                <p className='ann_contact_note'>
                  Une E-Consultation de 30 minutes avec un juriste Qanoune
                  qualifie votre problématique et vous oriente vers le bon
                  cabinet.
                </p>
                <div className='ann_contact_actions'>
                  <Link href='/reservation'>
                    <a className='qa_btn is_outline is_full'>
                      Réserver une E-Consultation
                    </a>
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <TestimonialsCta />
      </div>
    </>
  )
}

export const getServerSideProps: GetServerSideProps = async ({
  params,
  resolvedUrl,
}) => {
  const pid = params.pid as string
  // Staging preview: demo professionals live in the bundle, not the API.
  if (isDemoMode() && isDemoId(pid)) {
    const demo = findDemo(pid)
    if (demo) {
      const url = `${process.env.NEXT_PUBLIC_HOSTNAME}${resolvedUrl}`
      return { props: { listing: demo, url } }
    }
    return { notFound: true }
  }
  try {
    const listing = await api.getListing(pid)
    const url = `${process.env.NEXT_PUBLIC_HOSTNAME}${resolvedUrl}`
    return { props: { listing, url } }
  } catch (error) {
    return { notFound: true }
  }
}

export default Page
