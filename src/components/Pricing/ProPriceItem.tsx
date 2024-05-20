import React, { useState } from 'react'
import ReactCardFlip from 'react-card-flip'
import { FaCheck } from 'react-icons/fa'

type Props = {
  title: string[]
  subtitle: string
  services: string[]
  index: number
}

const ProPriceItem = (props: Props) => {
  const { title, subtitle, services, index } = props
  const [flipped, setFlipped_] = useState<boolean>(false)

  return (
    <div className='col-lg-4 col-sm-12 col-sm-12'>
      <ReactCardFlip isFlipped={flipped} flipDirection='horizontal'>
        <div className='price_item_pro price_item_bg_blue'>
          <div className='price_item_big_title'>
            <div className='number'>{index + 1}</div>
            <div className='title'>
              <div>Accès</div>
              <div className='text-orange'>{title}</div>
            </div>
          </div>
        </div>
        <div className='price_item_pro'>
          <div className='price_item_pro_title'>
            <div className='bg_header_rounded'>
              <h5 className='f_p f_size_20 f_600 t_color2 mt_10'>
                {title.join(' ')}
              </h5>
              <p>{subtitle}</p>
            </div>
          </div>
          <ul className='list-unstyled p_list text-left'>
            {services.map((service, idx) => (
              <li key={idx}>
                <FaCheck />
                {service}
              </li>
            ))}
          </ul>
        </div>
      </ReactCardFlip>
    </div>
  )
}
export default ProPriceItem
