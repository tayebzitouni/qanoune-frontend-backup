import React, { useMemo, useState } from 'react'
import { LuCalendarCheck, LuClock, LuShare2, LuTag } from 'react-icons/lu'

import {
  RegistrationView,
  isActiveRegistration,
} from '@/api/eventRegistration.api'

import CoverImage from './CoverImage'
import {
  actionOf,
  dayLabel,
  filterLibrary,
  initialsOf,
  kindOf,
  LibraryFilter,
  LibraryItem,
  priceLabel,
  sortLibrary,
  timeRangeLabel,
  WEBINAR_FILTERS,
} from './library'
import SectionBanner, { BannerTag, toggleIn } from './SectionBanner'

const HEADERS = ['is_gold', 'is_blue', 'is_mix']

const TAGS: BannerTag[] = WEBINAR_FILTERS.map(([key, label]) => ({
  key,
  label,
}))

const Card = ({
  item,
  tone,
  registration,
  onRegister,
  onShared,
}: {
  item: LibraryItem
  tone: string
  /** The signed-in visitor's registration for this event, if they have one. */
  registration?: RegistrationView
  onRegister: (item: LibraryItem) => void
  onShared: (title: string) => void
}) => {
  const action = actionOf(item)
  // Registered, for an event still to come: said instead of the button. An unpaid
  // one offers to resume the payment.
  const registered = !item.past && isActiveRegistration(registration)
  const waitingForPayment = registered && registration?.status === 'pending'
  const time = timeRangeLabel(item.startsAt, item.endsAt)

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
        <CoverImage className='la_card_cover' src={item.image} />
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
              <LuCalendarCheck aria-hidden='true' /> {dayLabel(item.startsAt)}
            </li>
            {time ? (
              <li>
                <LuClock aria-hidden='true' /> {time}
              </li>
            ) : null}
            <li>
              <LuTag aria-hidden='true' />{' '}
              {priceLabel(item.price, item.priceDzd)}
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
          {registered && !waitingForPayment ? (
            <span className='la_card_note is_registered' role='status'>
              ✓ Vous êtes inscrit(e)
            </span>
          ) : waitingForPayment ? (
            <button
              type='button'
              className='la_card_cta'
              onClick={() => onRegister(item)}
            >
              Reprendre le paiement
            </button>
          ) : action.kind === 'link' ? (
            <a
              className='la_card_cta'
              href={action.href}
              target='_blank'
              rel='noopener noreferrer'
            >
              {action.label}
            </a>
          ) : action.kind === 'register' ? (
            <button
              type='button'
              className='la_card_cta'
              onClick={() => onRegister(item)}
            >
              {action.label}
            </button>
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
 * "Webinaires & événements": the events the team added from the back-office, with
 * a search and the Passé / À venir / Gratuits / Payants filters. A card shows the
 * programme, the date and time, the price and the speaker; its button registers
 * inside Qanoune ("S'inscrire") or, once over, opens the replay. A visitor who is
 * already registered is told so instead.
 */
const WebinarLibrary = ({
  items,
  registrations,
  onRegister,
}: {
  items: LibraryItem[]
  /** The signed-in visitor's registrations, by event id. */
  registrations: Record<string, RegistrationView>
  onRegister: (item: LibraryItem) => void
}) => {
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
        description='Nos lives, workshops et Juris Meet-up : inscrivez-vous, partagez ou revoyez les replays.'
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
                registration={registrations[item.id]}
                onRegister={onRegister}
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
