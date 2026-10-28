import Link from 'next/link'
import React, { useMemo, useState } from 'react'
import {
  LuArrowRight,
  LuBookOpen,
  LuClock,
  LuExternalLink,
  LuFileSignature,
  LuSearch,
} from 'react-icons/lu'

import { PAYS_COUVERTS } from '@/components/EServices/data'
import { flagSrc } from '@/components/Qanoune/countryFlag'
import TestimonialsCta from '@/components/Qanoune/TestimonialsCta'

import { LAWASIS_GUIDES, matchesGuide } from './guides'
import { LibraryItem } from './library'
import WebinarLibrary from './WebinarLibrary'

/*
 * LawAssis, the documentation hub, as the design draws it: the guides from public
 * sources, the webinars, videos and podcasts, then the Contratèque.
 *
 *  - The guides are the design's list (guides.ts).
 *  - The library is filled by the team from the back-office.
 *  - The Contratèque is announced, not opened: it is « bientôt disponible ».
 */
const LawasisPage = ({ library }: { library: LibraryItem[] }) => {
  const [query, setQuery] = useState('')
  const guides = useMemo(
    () => LAWASIS_GUIDES.filter((guide) => matchesGuide(guide, query)),
    [query],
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
            décisions et la Contratèque : le droit, la conformité, le business
            et la tech à portée de main.
          </p>

          <label className='la_search'>
            <LuSearch aria-hidden='true' />
            <span className='la_sr'>Rechercher dans LawAssis</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Rechercher un guide…'
            />
          </label>

          <div className='la_links'>
            <a href='#guides'>Guides juridiques</a>
            <a href='#videos'>Webinaires &amp; podcasts</a>
            <a href='#contractek'>Contratèque</a>
          </div>
        </div>
      </section>

      <section id='guides' className='ac_wrap ac_section la_section'>
        <div className='la_section_head'>
          <span className='la_tag'>
            <LuBookOpen aria-hidden='true' /> Guides juridiques
          </span>
          <h2 className='ac_h2'>Des guides pour agir en confiance</h2>
          <p className='ac_lede'>
            {guides.length} guide{guides.length > 1 ? 's' : ''}
          </p>
        </div>

        <div className='ac_guides_grid'>
          {guides.map((guide) => (
            <article className='ac_guide' key={guide.slug}>
              <img
                className='ac_guide_cover'
                src={guide.image}
                alt=''
                loading='lazy'
                width={576}
                height={384}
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
                  <a href={guide.url} target='_blank' rel='noopener noreferrer'>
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
      </section>

      <WebinarLibrary items={library} />

      <section id='contractek' className='ac_wrap ac_section la_section'>
        <div className='la_soon'>
          <span className='la_tag'>
            <LuFileSignature aria-hidden='true' /> Contratèque
          </span>
          <h2 className='ac_h2'>La Contratèque arrive bientôt</h2>
          <p className='la_soon_text'>
            Notre bibliothèque de modèles de contrats personnalisables ouvrira
            prochainement. Elle sera accessible ici, dans LawAssis, dès son
            lancement.
          </p>
          <span className='la_soon_pill'>
            <LuClock aria-hidden='true' /> Bientôt disponible
          </span>
        </div>
      </section>

      <TestimonialsCta />
    </div>
  )
}

export default LawasisPage
