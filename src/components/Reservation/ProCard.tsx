import Link from 'next/link'
import React, { PropsWithChildren } from 'react'
import {
  LuBadgeCheck,
  LuCalendarCheck,
  LuCalendarX,
  LuClock,
  LuFacebook,
  LuGlobe,
  LuLinkedin,
  LuMapPin,
  LuMessageCircle,
  LuMessageSquare,
  LuPhone,
} from 'react-icons/lu'

import { canMessage, messageHref } from '@/components/Annuaire/messaging'
import { flagSrc } from '@/components/Qanoune/countryFlag'

import { FeaturedPro } from './data'

/*
 * Professional card.
 * Ported from the Qanoune Connect export (components/qanoune/pro-card.tsx).
 *
 * Only the grid layout is ported. The export also has a `list` variant used by
 * the annuaire, which is out of scope until that page is migrated.
 */

const initials = (nom: string) =>
  nom
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

const SocialLink = (
  props: PropsWithChildren<{ href: string; label: string }>,
) => (
  <a
    href={props.href}
    target='_blank'
    rel='noreferrer noopener'
    aria-label={props.label}
    title={props.label}
    className='resa_social'
  >
    {props.children}
  </a>
)

const ProCard = ({ pro }: { pro: FeaturedPro }) => {
  const premium = pro.plan === 'suits'

  return (
    <article className='resa_pro'>
      <div className='resa_pro_head'>
        <span className='resa_pro_avatar_wrap'>
          <span className='resa_pro_avatar'>{initials(pro.nom)}</span>
          <span className='resa_pro_flag' title={pro.pays}>
            <img
              src={flagSrc(pro.pays)}
              alt={`Drapeau ${pro.pays}`}
              loading='lazy'
            />
          </span>
        </span>

        <div className='resa_pro_ident'>
          <div className='resa_pro_name_row'>
            <h3 className='resa_pro_name'>
              {pro.civilite} {pro.nom}
            </h3>
            {pro.verifie && (
              <span
                className='resa_pill is_success'
                title='Identité et inscription professionnelle vérifiées'
              >
                <LuBadgeCheck /> Professionnel vérifié
              </span>
            )}
          </div>

          <p className='resa_pro_profession'>{pro.profession}</p>

          <p className='resa_pro_place'>
            <LuMapPin />
            <span>
              {pro.ville}, {pro.pays}
            </span>
          </p>

          <div className='resa_pro_tags'>
            {pro.competences.slice(0, 3).map((c) => (
              <span key={c} className='resa_tag'>
                {c}
              </span>
            ))}
          </div>

          <div className='resa_pro_meta'>
            <span className='resa_pro_years'>
              {pro.experience} ans d&apos;expérience
            </span>
            <span>{pro.langues.join(' · ')}</span>
          </div>
        </div>
      </div>

      <div className='resa_pro_foot'>
        <div className='resa_pro_avail'>
          {pro.reservableEnLigne ? (
            <span className='resa_pill is_success'>
              <LuCalendarCheck /> Réservable en ligne
            </span>
          ) : (
            <span className='resa_pill is_muted'>
              <LuCalendarX /> Sur demande
            </span>
          )}
        </div>

        <p className='resa_pro_seen'>
          <LuClock /> Dernière connexion&nbsp;: {pro.derniereConnexion}
        </p>

        {premium && (
          <a
            href={`tel:${pro.telephone.replace(/\s/g, '')}`}
            className='resa_pro_phone'
          >
            <LuPhone /> {pro.telephone}
          </a>
        )}

        <div className='resa_pro_socials'>
          {pro.reseaux.site && (
            <SocialLink href={pro.reseaux.site} label='Site web'>
              <LuGlobe />
            </SocialLink>
          )}
          {pro.reseaux.linkedin && (
            <SocialLink href={pro.reseaux.linkedin} label='LinkedIn'>
              <LuLinkedin />
            </SocialLink>
          )}
          {pro.reseaux.facebook && (
            <SocialLink href={pro.reseaux.facebook} label='Facebook'>
              <LuFacebook />
            </SocialLink>
          )}
          {premium && pro.reseaux.whatsapp && (
            <SocialLink href={pro.reseaux.whatsapp} label='WhatsApp'>
              <LuMessageCircle />
            </SocialLink>
          )}
        </div>

        <div className='resa_pro_actions'>
          <Link href={`/annuaire/${pro.id}`}>
            <a className='qa_btn is_outline is_grow'>Profil</a>
          </Link>
          {/*
            /message/<id>, not /annuaire/<id>#message: that anchor never
            existed, so this button silently did nothing but reload the profile.
          */}
          {canMessage(pro.plan) && (
            <Link href={messageHref(pro.id)}>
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
