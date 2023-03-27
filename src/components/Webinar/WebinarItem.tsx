import Image from 'next/image'
import React from 'react'
import { FaCalendarCheck, FaClock } from 'react-icons/fa'
import { IoPricetag } from 'react-icons/io5'
import { RiShareFill } from 'react-icons/ri'

import { Webinar } from '@/api/models/webinar'

type Props = {
  webinar: Webinar
  className: string
}

const WebinarItem = ({ webinar, className }: Props) => {
  const {
    id,
    cover,
    imageUrl,
    title,
    subtitle,
    country,
    price,
    startsAt,
    endsAt,
  } = webinar

  // TODO: only cover should remain
  const image = cover ? cover.url : imageUrl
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

  const buttonTitle =
    Date.parse(endsAt) < Date.now() ? 'Replay' : 'Je participe'

  return (
    <div className={className} key={id}>
      <div className='webinar_item'>
        {country && (
          <div className='blog_flag'>
            <Image
              src={`/img/flags/${country.toLowerCase()}.png`}
              alt={country}
              width='25'
              height='25'
            />
          </div>
        )}

        <div className='cover'>
          <img src={image} alt={title} />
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
                <div className='heure'>
                  <IoPricetag />
                  {price > 0 ? `${price} €` : 'Gratuit'}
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
              <div className='name'>MAYA</div>
              <div className='job'>Chargée de communication</div>
            </div>
          </div>
          <div className='bottom_side'>
            <button className='btn btn_three pr_50 pl_50'>{buttonTitle}</button>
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
