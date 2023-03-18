import { useRouter } from 'next/router'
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

  const startDate = new Date(startsAt).toLocaleDateString('fr-FR', {
    dateStyle: 'long',
  })
  const endDate = new Date(endsAt).toLocaleDateString('fr-FR', {
    dateStyle: 'long',
  })
  const startTime = new Date(startsAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })
  const endTime = new Date(endsAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  })

  const  buttonTitle = Date.parse(endsAt) < Date.now() ? 'Replay': 'Je participe'

  return (
    <div className={className} key={id}>
      <div className='webinar_item'>
        {country && country !== 'ALL' ? (
          <div className='blog_flag'>
            <img src={`/img/flags/${country}.png`} alt={country} />
          </div>
        ) : (
          ''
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
