import React, { useMemo, useState } from 'react'
import {
  LuCalendarCheck,
  LuClock,
  LuHeadphones,
  LuPlay,
  LuSearch,
  LuShare2,
  LuTag,
  LuVideo,
} from 'react-icons/lu'

import { flagSrc } from '@/components/Qanoune/countryFlag'

import {
  actionOf,
  filterLibrary,
  kindOf,
  LIBRARY_FILTERS,
  LibraryFilter,
  LibraryItem,
  sortLibrary,
} from './library'

const dateLabel = (iso: string, withTime: boolean): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date à confirmer'
  const day = date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  if (!withTime) return day
  return `${day} · ${date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

const HEADERS = ['is_gold', 'is_blue', 'is_mix']

const Card = ({
  item,
  tone,
  onShared,
}: {
  item: LibraryItem
  tone: string
  onShared: (title: string) => void
}) => {
  const action = actionOf(item)
  const Icon = item.isPodcast ? LuHeadphones : item.videoUrl ? LuVideo : null

  const share = async () => {
    const url =
      item.videoUrl ||
      item.registerUrl ||
      `${window.location.origin}/lawasis#videos`
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, url })
        return
      }
      await navigator.clipboard.writeText(url)
      onShared(item.title)
    } catch {
      // Sharing was cancelled, or the browser refused the clipboard.
    }
  }

  return (
    <article className='la_card'>
      {item.cover ? (
        <img className='la_card_cover' src={item.cover} alt='' loading='lazy' />
      ) : null}
      <div className={`la_card_head ${tone}`}>
        <p>
          {Icon ? <Icon aria-hidden='true' /> : null} {kindOf(item)}
        </p>
        <h3>{item.title}</h3>
      </div>
      <div className='la_card_body'>
        {item.subtitle ? <p className='la_card_text'>{item.subtitle}</p> : null}
        <ul className='la_card_facts'>
          <li>
            <LuCalendarCheck aria-hidden='true' />{' '}
            {dateLabel(item.startsAt, !item.past && !item.videoUrl)}
          </li>
          {!item.past && !item.videoUrl ? (
            <li>
              <LuClock aria-hidden='true' /> Heure en GMT
            </li>
          ) : null}
          <li>
            <LuTag aria-hidden='true' />{' '}
            {item.price === 0 ? 'Gratuit' : `${item.price} €`}
          </li>
          {item.country ? (
            <li>
              <img
                className='la_card_flag'
                src={flagSrc(item.country)}
                alt=''
                loading='lazy'
              />{' '}
              {item.country}
            </li>
          ) : null}
        </ul>
        <div className='la_card_foot'>
          {action.kind === 'link' ? (
            <a
              className='la_card_cta'
              href={action.href}
              target='_blank'
              rel='noopener noreferrer'
            >
              {item.videoUrl ? <LuPlay aria-hidden='true' /> : null}{' '}
              {action.label}
            </a>
          ) : (
            <span className='la_card_note'>{action.label}</span>
          )}
          <button
            type='button'
            className='la_card_share'
            aria-label={`Partager ${item.title}`}
            onClick={share}
          >
            <LuShare2 aria-hidden='true' />
          </button>
        </div>
      </div>
    </article>
  )
}

/**
 * "Webinaires & podcasts": the library the team fills from the back-office, with
 * a search and the filters of the design. Nothing here is written in the page.
 */
const WebinarLibrary = ({ items }: { items: LibraryItem[] }) => {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<LibraryFilter[]>([])
  const [copied, setCopied] = useState('')

  const shown = useMemo(
    () => sortLibrary(filterLibrary(items, query, active)),
    [items, query, active],
  )

  const toggle = (filter: LibraryFilter) =>
    setActive((current) =>
      current.includes(filter)
        ? current.filter((entry) => entry !== filter)
        : [...current, filter],
    )

  return (
    <section id='videos' className='la_lib la_section'>
      <div className='la_lib_banner'>
        <div className='la_lib_inner'>
          <h2 className='la_lib_title'>
            Webinaires &amp; <strong>Podcasts</strong>
          </h2>
          <p className='la_lib_lead'>
            Nos lives, workshops et Juris Meet-up, ainsi que les vidéos et
            podcasts sur l’actualité du droit et des affaires.
          </p>
          <label className='la_lib_search'>
            <span className='la_sr'>Rechercher un webinaire ou un podcast</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Mot clé'
            />
            <LuSearch aria-hidden='true' />
          </label>
          <div className='la_lib_filters'>
            {LIBRARY_FILTERS.map(([filter, label]) => (
              <button
                key={filter}
                type='button'
                aria-pressed={active.includes(filter)}
                className={active.includes(filter) ? 'is_on' : undefined}
                onClick={() => toggle(filter)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className='la_lib_inner la_lib_list'>
        <p className='la_lib_count' aria-live='polite'>
          {shown.length} contenu{shown.length > 1 ? 's' : ''}
          {copied ? ` · lien de « ${copied} » copié` : ''}
        </p>
        {shown.length ? (
          <div className='la_lib_grid'>
            {shown.map((item, index) => (
              <Card
                key={item.id}
                item={item}
                tone={HEADERS[index % HEADERS.length]}
                onShared={setCopied}
              />
            ))}
          </div>
        ) : (
          <p className='la_lib_empty'>
            {items.length
              ? 'Aucun contenu ne correspond à ces critères.'
              : 'Les prochains webinaires, vidéos et podcasts seront publiés ici.'}
          </p>
        )}
      </div>
    </section>
  )
}

export default WebinarLibrary
