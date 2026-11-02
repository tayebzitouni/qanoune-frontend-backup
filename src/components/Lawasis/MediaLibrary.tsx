import React, { useMemo, useState } from 'react'
import { LuHeadphones, LuPlay, LuVideo } from 'react-icons/lu'

import {
  actionOf,
  filterLibrary,
  LibraryFilter,
  LibraryItem,
  MEDIA_FILTERS,
  sortLibrary,
} from './library'
import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'

// UTC, like the webinars: the page must read the same on the server and in the
// browser.
const dayLabel = (iso: string): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const TAGS: BannerTag[] = MEDIA_FILTERS.map(([key, label]) => ({ key, label }))

const MediaCard = ({ item }: { item: LibraryItem }) => {
  const action = actionOf(item)
  const podcast = item.kind === 'podcast'
  const Icon = podcast ? LuHeadphones : LuVideo
  const byline = [item.speakerName, item.speakerRole]
    .filter(Boolean)
    .join(' · ')

  const thumb = (
    <div className='la_media_thumb'>
      <img
        src={item.image}
        alt=''
        loading='lazy'
        onError={(event) => {
          // A picture that cannot load is replaced by a neutral one, never left broken.
          const img = event.currentTarget
          if (!img.src.endsWith('/img/lawassis/law.jpg')) {
            img.src = '/img/lawassis/law.jpg'
          }
        }}
      />
      <span className='la_media_play' aria-hidden='true'>
        <LuPlay />
      </span>
      <span className='la_media_type'>
        <Icon aria-hidden='true' /> {podcast ? 'Podcast' : 'Vidéo'}
      </span>
    </div>
  )

  return (
    <article className='la_media_card'>
      {action.kind === 'link' ? (
        <a
          href={action.href}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={`${action.label} : ${item.title}`}
        >
          {thumb}
        </a>
      ) : (
        thumb
      )}
      <div className='la_media_body'>
        {byline ? <p className='la_media_series'>{byline}</p> : null}
        <h3>{item.title}</h3>
        {item.subtitle ? (
          <p className='la_media_text'>{item.subtitle}</p>
        ) : null}
        <div className='la_media_meta'>
          {item.language ? (
            <span className='la_media_lang'>{item.language}</span>
          ) : null}
          {dayLabel(item.startsAt) ? (
            <span>{dayLabel(item.startsAt)}</span>
          ) : null}
        </div>
        <div className='la_media_foot'>
          {action.kind === 'link' ? (
            <a
              className='la_card_cta'
              href={action.href}
              target='_blank'
              rel='noopener noreferrer'
            >
              <LuPlay aria-hidden='true' /> {action.label}
            </a>
          ) : (
            <span className='la_card_note'>{action.label}</span>
          )}
        </div>
      </div>
    </article>
  )
}

/**
 * "Le droit à écouter, en français et en arabe": the videos and the podcasts the
 * team added from the back-office, as the design lays them out (a picture, the
 * type, the title, the text), with a search and the Vidéos / Podcasts tags. A video
 * is opened with "Voir", a podcast with "Écouter".
 */
const MediaLibrary = ({ items }: { items: LibraryItem[] }) => {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<LibraryFilter[]>([])

  const media = useMemo(
    () => items.filter((item) => item.kind !== 'webinar'),
    [items],
  )
  const shown = useMemo(
    () => sortLibrary(filterLibrary(media, query, active)),
    [media, query, active],
  )

  return (
    <section id='videotheque' className='la_lib la_section'>
      <SectionBanner
        title={
          <>
            Le droit à écouter, <b>en français et en arabe</b>
          </>
        }
        description='Nos vidéos et nos épisodes sous format court, à regarder ou à écouter où que vous soyez : en voiture, en déplacement.'
        query={query}
        onQuery={setQuery}
        placeholder='Rechercher une vidéo ou un podcast'
        tags={TAGS}
        active={active}
        onToggle={(key) =>
          setActive(
            (current) => toggleIn(current as string[], key) as LibraryFilter[],
          )
        }
      />

      <div className='la_lib_inner la_lib_list'>
        <p className='la_lib_count' aria-live='polite'>
          {shown.length} vidéo(s) et podcast(s)
        </p>
        {shown.length ? (
          <div className='la_media_grid'>
            {shown.map((item) => (
              <MediaCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <p className='la_lib_empty'>
            {media.length
              ? 'Aucun contenu ne correspond à ces critères.'
              : 'Les prochaines vidéos et les prochains podcasts seront publiés ici.'}
          </p>
        )}
        {media.some((item) => item.videoUrl) ? (
          <p className='la_lib_legal'>
            Vidéos et podcasts externes : licence YouTube standard, lecture sur
            YouTube uniquement. Ils restent la propriété de leurs éditeurs et ne
            sont ni téléchargés ni réutilisés à des fins publicitaires.
          </p>
        ) : null}
      </div>
    </section>
  )
}

export default MediaLibrary
