import React, { useMemo, useState } from 'react'
import { LuCalendarCheck, LuPlay, LuShare2 } from 'react-icons/lu'

import {
  actionOf,
  filterLibrary,
  initialsOf,
  kindOf,
  LibraryFilter,
  LibraryItem,
  sortLibrary,
  WEBINAR_FILTERS,
} from './library'
import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'

// Always in UTC: the server renders the page in its own timezone and the browser
// in the visitor's, and a label that differs between the two breaks hydration.
// The times are announced in GMT, so this is also what the card says.
const dateLabel = (iso: string, withTime: boolean): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Date à confirmer'
  const day = date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  if (!withTime) return day
  return `${day} · ${date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  })} GMT`
}

const HEADERS = ['is_gold', 'is_blue', 'is_mix']

const TAGS: BannerTag[] = WEBINAR_FILTERS.map(([key, label]) => ({
  key,
  label,
}))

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

  const share = async () => {
    const url = item.videoUrl || `${window.location.origin}/lawasis#evenements`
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
      {item.hasImage ? (
        <img
          className='la_card_cover'
          src={item.image}
          alt=''
          loading='lazy'
          onError={(event) => {
            event.currentTarget.style.display = 'none'
          }}
        />
      ) : null}
      <div className={`la_card_head ${tone}`}>
        <p>{kindOf(item)}</p>
        <h3>{item.title}</h3>
      </div>
      <div className='la_card_body'>
        {item.subtitle ? <p className='la_card_text'>{item.subtitle}</p> : null}
        <div className='la_card_row'>
          <ul className='la_card_facts'>
            <li>
              <LuCalendarCheck aria-hidden='true' />{' '}
              {dateLabel(item.startsAt, !item.past)}
            </li>
          </ul>
          {item.speakerName ? (
            <div className='la_card_speaker'>
              <span className='la_card_avatar'>
                {initialsOf(item.speakerName)}
              </span>
              <span className='la_card_speaker_name'>{item.speakerName}</span>
              {item.speakerRole ? (
                <span className='la_card_speaker_role'>{item.speakerRole}</span>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className='la_card_foot'>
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
 * "Webinaires & événements": the webinars the team added from the back-office,
 * with a search and the Passé / À venir filters. A card opens its webinar
 * ("Voir"); nothing here is paid for or registered for.
 */
const WebinarLibrary = ({ items }: { items: LibraryItem[] }) => {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<LibraryFilter[]>([])
  const [copied, setCopied] = useState('')

  const webinars = useMemo(
    () => items.filter((item) => item.kind === 'webinar'),
    [items],
  )
  const shown = useMemo(
    () => sortLibrary(filterLibrary(webinars, query, active)),
    [webinars, query, active],
  )

  return (
    <section id='evenements' className='la_lib la_section'>
      <SectionBanner
        title={
          <>
            Webinaires &amp; <b>événements</b>
          </>
        }
        description='Nos lives, workshops et Juris Meet-up : retrouvez les webinaires et leurs replays.'
        query={query}
        onQuery={setQuery}
        placeholder='Rechercher un webinaire ou un événement'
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
          {shown.length} événement(s)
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
            {webinars.length
              ? 'Aucun contenu ne correspond à ces critères.'
              : 'Les prochains webinaires seront publiés ici.'}
          </p>
        )}
      </div>
    </section>
  )
}

export default WebinarLibrary
