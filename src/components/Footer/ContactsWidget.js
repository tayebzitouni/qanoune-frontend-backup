import React from 'react'
import { FaFacebook, FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa'
import {
  IoMailOutline,
  IoLocationOutline,
  IoLogoWhatsapp,
} from 'react-icons/io5'

const ContactsWidget = (props) => {
  let { ftitle } = props
  return (
    <div className='col-lg-3 col-md-6'>
      <div
        className='f_widget about-widget pl_50 wow fadeInLeft'
        data-wow-delay='0.4s'
      >
        <h3 className='f-title f_600 t_color f_size_18 mb_40'>{ftitle}</h3>
        <ul className='list-unstyled f_list'>
          <li>
            <IoLogoWhatsapp />{' '}
            <a href='https://api.whatsapp.com/send?phone=+330638050287'>
              +33 (0) 6 38 05 02 87
            </a>{' '}
          </li>
          <li>
            <IoMailOutline />{' '}
            <a href='mailto:contact@qanoune.com'>contact@qanoune.com</a>{' '}
          </li>
          <li>
            <IoLocationOutline /> <a href='/'>EURO_Maghreb</a>{' '}
          </li>
        </ul>
      </div>
      <div
        className='f_widget about-widget pl_50 wow fadeInLeft'
        data-wow-delay='0.4s'
      >
        <h3 className='f-title f_600 t_color f_size_18 mt_40'>
          Réseaux Sociaux
        </h3>
        <div className='f_social_icon_two f_size_24 text-left mt-3'>
          <a
            href='https://www.facebook.com/Qanounecom-France-106050975003474'
            target='_blank'
            rel='noreferrer'
          >
            <FaFacebook />
          </a>
          <a
            href='https://www.linkedin.com/company/qanoune/'
            target='_blank'
            rel='noreferrer'
          >
            <FaLinkedin />
          </a>
          <a
            href='https://www.youtube.com/channel/UCQBWISaO81ohuF9U6mI0ULQ'
            target='_blank'
            rel='noreferrer'
          >
            <FaYoutube />
          </a>
          <a
            href='https://www.instagram.com/qanoune_com/'
            target='_blank'
            rel='noreferrer'
          >
            <FaInstagram />
          </a>
        </div>
      </div>
    </div>
  )
}

export default ContactsWidget
