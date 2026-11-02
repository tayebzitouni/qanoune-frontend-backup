import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import { LuArrowRight, LuExternalLink, LuPlay } from 'react-icons/lu'

import { PAYS_COUVERTS } from '@/components/EServices/data'
import ComingSoon from '@/components/Qanoune/ComingSoon'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'

import { AUDIO_RESOURCES, matchesAudio } from './audio'
import ContractCatalogue from './ContractCatalogue'
import { LAWASIS_GUIDES, matchesGuide } from './guides'
import { LibraryItem } from './library'
import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'
import WebinarLibrary from './WebinarLibrary'

const GUIDE_TAGS: BannerTag[] = Array.from(
  new Set(LAWASIS_GUIDES.map((guide) => guide.category)),
).map((category) => ({ key: category, label: category }))

const AUDIO_TAGS: BannerTag[] = ['Français', 'Arabe'].map((language) => ({
  key: language,
  label: language,
}))

/*
 * LawAssis, the documentation hub, as the design draws it: the guides from public
 * sources, the webinars, videos and podcasts, the audio resources, then the
 * Contratèque. Each section opens with the same blue band (SectionBanner): its
 * title, a search box and the tags that filter its own list.
 *
 *  - The guides and the audio episodes are the design's lists (guides.ts, audio.ts).
 *  - The library is filled by the team from the back-office.
 *  - The Contratèque is shown behind the « bientôt disponible » veil: it is not open.
 */
const LawasisPage = ({ library }: { library: LibraryItem[] }) => {
  const [guideQuery, setGuideQuery] = useState('')
  const [guideTags, setGuideTags] = useState<string[]>([])
  const [audioQuery, setAudioQuery] = useState('')
  const [audioTags, setAudioTags] = useState<string[]>([])
  const guides = useMemo(
    () =>
      LAWASIS_GUIDES.filter(
        (guide) =>
          matchesGuide(guide, guideQuery) &&
          (!guideTags.length || guideTags.includes(guide.category)),
      ),
    [guideQuery, guideTags],
  )
  const audios = useMemo(
    () =>
      AUDIO_RESOURCES.filter(
        (audio) =>
          matchesAudio(audio, audioQuery) &&
          (!audioTags.length || audioTags.includes(audio.language)),
      ),
    [audioQuery, audioTags],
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
              <span>LawAssis</span>
            </span>
            , la documentation Qanoune
          </h1>
          <p className='la_lead'>
            Des guides de sources publiques, des vidéos pour éclairer vos
            décisions, des ressources audio et Contratèque : le droit, la
            conformité, le business et la tech à portée de main.
          </p>

          <div className='la_links'>
            <a href='#guides'>Guides juridiques</a>
            <a href='#videos'>Webinaires &amp; podcasts</a>
            <a href='#audio'>Ressources audio</a>
            <a href='#contractek'>Contratèque</a>
          </div>
        </div>
      </section>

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

      <WebinarLibrary items={library} />

      <section id='audio' className='la_lib la_section'>
        <SectionBanner
          title={
            <>
              Le droit à écouter, <b>en français et en arabe</b>
            </>
          }
          description='Nos épisodes remplacent les anciens webinaires : format court, écoutable en voiture ou en déplacement, avec la transcription écrite.'
          query={audioQuery}
          onQuery={setAudioQuery}
          placeholder='Rechercher un podcast par sujet ou mot clé'
          tags={AUDIO_TAGS}
          active={audioTags}
          onToggle={(key) => setAudioTags((current) => toggleIn(current, key))}
        />

        <div className='la_lib_inner la_lib_list'>
          <p className='la_lib_count' aria-live='polite'>
            {audios.length} podcast(s)
          </p>
          <div className='la_audio_grid'>
            {audios.map((audio) => (
              <article className='la_audio' key={audio.slug}>
                <button
                  type='button'
                  className='la_audio_play'
                  disabled
                  aria-label={`${audio.title} : bientôt disponible`}
                  title='Bientôt disponible'
                >
                  <LuPlay aria-hidden='true' />
                </button>
                <div className='la_audio_body'>
                  <p className='la_audio_series'>{audio.series}</p>
                  <h3>{audio.title}</h3>
                  <p className='la_audio_summary'>{audio.summary}</p>
                  <p className='la_audio_meta'>
                    <span className='ac_guide_tag'>{audio.language}</span>
                    <span>{audio.duration}</span>
                    <span>· Transcription disponible</span>
                  </p>
                </div>
              </article>
            ))}
            {audios.length === 0 ? (
              <p className='la_empty'>
                Aucune ressource audio pour cette recherche.
              </p>
            ) : null}
          </div>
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
