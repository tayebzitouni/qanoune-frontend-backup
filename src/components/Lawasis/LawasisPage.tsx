import Link from 'next/link'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { LuArrowRight, LuExternalLink } from 'react-icons/lu'

import EventRegistrationAPI, {
  RegistrationView,
  isActiveRegistration,
} from '@/api/eventRegistration.api'
import { PAYS_COUVERTS } from '@/components/EServices/data'
import ComingSoon from '@/components/Qanoune/ComingSoon'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'
import { useSession } from '@/components/session/SessionProvider'

import ContractCatalogue from './ContractCatalogue'
import EventRegistrationModal from './EventRegistrationModal'
import { LAWASIS_GUIDES, matchesGuide } from './guides'
import { LibraryItem } from './library'
import MediaLibrary from './MediaLibrary'
import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'
import WebinarLibrary from './WebinarLibrary'

const GUIDE_TAGS: BannerTag[] = Array.from(
  new Set(LAWASIS_GUIDES.map((guide) => guide.category)),
).map((category) => ({ key: category, label: category }))

/*
 * LawAsis, the documentation hub, in the design's order: the webinars and events,
 * the videos and podcasts, the guides from public sources, then the Contratèque.
 * Each section opens with the same blue band (SectionBanner): its title, a search
 * box and the tags that filter its own list.
 *
 *  - The webinars, videos and podcasts are filled by the team from the back-office
 *    (Webinaires & vidéos), by type; hidden ones never reach this page. A webinar
 *    is an event: "S'inscrire" registers inside Qanoune (free, or paid through the
 *    same payment service as everything else), "Replay" opens it once it is over.
 *    A video opens with "Voir", a podcast with "Écouter".
 *  - The guides are the design's list of public sources (guides.ts).
 *  - The Contratèque is shown behind the « bientôt disponible » veil: it is not
 *    open, and no model can be reached through it.
 */
const LawasisPage = ({ library }: { library: LibraryItem[] }) => {
  const { session } = useSession()
  // The event whose registration dialog is open, and what the signed-in visitor is
  // already registered for (so a card can say so instead of offering the button).
  const [registerFor, setRegisterFor] = useState<LibraryItem | null>(null)
  const [registrations, setRegistrations] = useState<
    Record<string, RegistrationView>
  >({})

  useEffect(() => {
    if (!session) {
      setRegistrations({})
      return undefined
    }
    let cancelled = false
    EventRegistrationAPI.mine()
      .then((list) => {
        if (cancelled) return
        const byEvent: Record<string, RegistrationView> = {}
        // Newest first: the first active one of an event is the one that counts.
        list.forEach((registration) => {
          if (
            isActiveRegistration(registration) &&
            !byEvent[registration.event.id]
          ) {
            byEvent[registration.event.id] = registration
          }
        })
        setRegistrations(byEvent)
      })
      .catch(() => {
        // Not being able to read them only means the cards offer the button.
      })
    return () => {
      cancelled = true
    }
  }, [session])

  const onRegistrationChanged = useCallback(
    (registration: RegistrationView) => {
      setRegistrations((current) => {
        const next = { ...current }
        if (isActiveRegistration(registration)) {
          next[registration.event.id] = registration
        } else {
          delete next[registration.event.id]
        }
        return next
      })
    },
    [],
  )

  const [guideQuery, setGuideQuery] = useState('')
  const [guideTags, setGuideTags] = useState<string[]>([])
  const guides = useMemo(
    () =>
      LAWASIS_GUIDES.filter(
        (guide) =>
          matchesGuide(guide, guideQuery) &&
          (!guideTags.length || guideTags.includes(guide.category)),
      ),
    [guideQuery, guideTags],
  )
  return (
    <div className='ac_page la_page'>
      <section className='la_hero'>
        <div className='la_hero_inner'>
          <p className='la_countries'>
            {PAYS_COUVERTS.map((c) => (
              <span key={c}>
                <img src={flagSrc(c)} alt={`Drapeau ${c}`} loading='lazy' /> {c}
              </span>
            ))}
          </p>
          <h1>
            <span className='la_hl'>
              <span>LawAsis</span>
            </span>
            , la documentation Qanoune
          </h1>
          <p className='la_lead'>
            Webinaires et événements, vidéos et podcasts, guides de sources
            publiques et modèles d’actes Contratèque : le droit, la conformité,
            le business et la tech à portée de main.
          </p>

          <div className='la_links'>
            <a href='#evenements'>Événements</a>
            <a href='#videotheque'>Vidéothèque</a>
            <a href='#guides'>Guides</a>
            <a href='#contractek'>Contratèque</a>
          </div>
        </div>
      </section>

      <WebinarLibrary
        items={library}
        registrations={registrations}
        onRegister={setRegisterFor}
      />
      <EventRegistrationModal
        item={registerFor}
        onClose={() => setRegisterFor(null)}
        onChanged={onRegistrationChanged}
      />

      <MediaLibrary items={library} />

      <section id='guides' className='la_lib la_section'>
        <SectionBanner
          title={
            <>
              Guides juridiques&nbsp;: <b>agir en confiance</b>
            </>
          }
          description='Des guides issus de sources publiques sur le droit, la conformité, le business et la tech.'
          query={guideQuery}
          onQuery={setGuideQuery}
          placeholder='Rechercher un guide par sujet ou mot clé'
          tags={GUIDE_TAGS}
          active={guideTags}
          onToggle={(key) => setGuideTags((current) => toggleIn(current, key))}
        />

        <div className='la_lib_inner la_lib_list'>
          <p className='la_lib_count' aria-live='polite'>
            {guides.length} guide(s)
          </p>
          <div className='ac_guides_grid'>
            {guides.map((guide) => (
              <article className='ac_guide' key={guide.slug}>
                <img
                  className='ac_guide_cover'
                  src={guide.image}
                  alt=''
                  loading='lazy'
                />
                <div className='ac_guide_body'>
                  <div className='ac_guide_meta'>
                    <span className='ac_guide_tag'>{guide.category}</span>
                    <span className='ac_flags'>
                      {guide.countries.map((country) => (
                        <img
                          key={country}
                          className='ac_flag'
                          src={flagSrc(country)}
                          alt={`Drapeau ${country}`}
                          title={country}
                        />
                      ))}
                    </span>
                  </div>
                  <h3>{guide.title}</h3>
                  <p>{guide.summary}</p>
                  <p className='la_guide_source'>
                    {guide.source} · {guide.countries.join(', ')}
                  </p>
                  <div className='ac_guide_foot'>
                    <a
                      href={guide.url}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      Lire le guide <LuExternalLink aria-hidden='true' />
                    </a>
                    <a
                      className='la_guide_proof'
                      href={guide.proof}
                      target='_blank'
                      rel='noopener noreferrer'
                    >
                      {guide.licence} · source et droits
                    </a>
                  </div>
                </div>
              </article>
            ))}
            {guides.length === 0 ? (
              <p className='la_empty'>
                Aucun guide ne correspond à cette recherche.
              </p>
            ) : null}
          </div>
          <p className='la_guides_more'>
            <Link href='/guides'>
              <a className='ac_pill'>
                Les guides Qanoune <LuArrowRight aria-hidden='true' />
              </a>
            </Link>
          </p>
        </div>
      </section>

      <section id='contractek' className='la_lib la_section'>
        <ComingSoon>
          <ContractCatalogue />
        </ComingSoon>
      </section>

      <section className='ac_wrap la_section la_regular'>
        <div className='la_band'>
          <h2>Des besoins plus réguliers ?</h2>
          <p>
            Des forfaits sont disponibles pour gérer davantage de documents, de
            relectures et de besoins juridiques avec un accompagnement régulier.
          </p>
          <Link href='/service#abonnements'>
            <a className='la_band_cta'>
              Découvrir nos forfaits <LuArrowRight aria-hidden='true' />
            </a>
          </Link>
        </div>
      </section>

      <TestimonialsCta />
    </div>
  )
}

export default LawasisPage
