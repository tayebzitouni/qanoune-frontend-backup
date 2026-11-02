import React from 'react'
import { FaCalendarCheck, FaClock } from 'react-icons/fa'
import { RiShareFill } from 'react-icons/ri'

import { Webinar } from '@/api/models/webinar'
import { safeUrl } from '@/components/Lawasis/library'

import { FALLBACK_WEBINAR_IMAGE, webinarImage } from './image'

type Props = {
  webinar: Webinar
  className: string
}

const WebinarItem = ({ webinar, className }: Props) => {
  const {
    id,
    title,
    subtitle,
    country,
    startsAt,
    endsAt,
    speakerName,
    speakerRole,
    mediaType,
  } = webinar
  const watchUrl = safeUrl(webinar.videoUrl)

  // The cover, else the video's own thumbnail, else a neutral picture: never broken.
  const image = webinarImage(webinar)
  const datetimeOptions: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  }

  const startDate = new Date(startsAt).toLocaleDateString(
    'fr-FR',
    datetimeOptions,
  )
  const endDate = new Date(endsAt).toLocaleDateString('fr-FR', datetimeOptions)
  const startTime = new Date(startsAt).toLocaleTimeString('fr-FR', timeOptions)
  const endTime = new Date(endsAt).toLocaleTimeString('fr-FR', timeOptions)

  // Opening the content is all there is to do: nothing is paid for or registered for.
  const buttonTitle = mediaType === 'podcast' ? 'Écouter' : 'Voir'

  return (
    <div className={className} key={id}>
      <div className='webinar_item'>
        {country && (
          <div className='blog_flag'>
            <img
              src={`/img/flags/${country.toUpperCase()}.png`}
              alt={country}
              width='25'
              height='25'
            />
          </div>
        )}

        <div className='cover'>
          <img
            src={image}
            alt={title}
            loading='lazy'
            onError={(event) => {
              const img = event.currentTarget
              if (!img.src.endsWith(FALLBACK_WEBINAR_IMAGE)) {
                img.src = FALLBACK_WEBINAR_IMAGE
              }
            }}
          />
          <h3 className='pointer'>{title}</h3>
          <div className='gradient'></div>
        </div>

        <div className='h_blog_content'>
          <p className='webinar-subtitle'>{subtitle}</p>
          <div className='content_side'>
            <div className='left_side'>
              <div className='details'>
                <div className='date'>
                  <FaCalendarCheck />
                  {startDate} - {endDate}
                </div>
                <div className='heure'>
                  <FaClock />
                  {startTime} - {endTime} GMT
                </div>
              </div>
            </div>
            <div className='right_side'>
              <img
                src={'/img/avatar/placeholder_femme.png'}
                className='avatar'
                alt='avatar'
                width='100'
              />
              {/* The speaker the team entered; MAYA only when none was. */}
              <div className='name'>{speakerName?.trim() || 'MAYA'}</div>
              <div className='job'>
                {speakerName?.trim()
                  ? speakerRole?.trim() || ''
                  : 'Chargée de communication'}
              </div>
            </div>
          </div>
          <div className='bottom_side'>
            {watchUrl ? (
              <a
                className='btn btn_three pr_50 pl_50'
                href={watchUrl}
                target='_blank'
                rel='noopener noreferrer'
              >
                {buttonTitle}
              </a>
            ) : null}
            <a className='btn btn_cirlce'>
              <RiShareFill />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WebinarItem
