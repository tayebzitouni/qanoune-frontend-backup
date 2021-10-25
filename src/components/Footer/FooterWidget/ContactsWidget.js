import React from 'react';
import Reveal from 'react-reveal/Reveal';
import { Link } from 'react-router-dom';
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa';
import {
  IoMailOutline,
  IoLocationOutline,
  IoLogoWhatsapp
} from 'react-icons/io5';


const ContactsWidget = props => {
  let { ftitle, FooterData } = props;
  return (
    <Reveal effect="fadeInUp" duration={1400}>
      <div className="col-lg-3 col-md-6">
        <div
          className="f_widget about-widget pl_50 wow fadeInLeft"
          data-wow-delay="0.4s"
        >
          <h3 className="f-title f_600 t_color f_size_18 mb_40">{ftitle}</h3>
          <ul className="list-unstyled f_list">
            <li>
              <IoLogoWhatsapp />{' '}
              <a href="https://api.whatsapp.com/send?phone=213795559302">
                +213 (0) 795 56 93 02
              </a>{' '}
            </li>
            <li>
              <IoMailOutline />{' '}
              <a href="mailto:hello@qanoune.com">hello@qanoune.com</a>{' '}
            </li>
            <li>
              <IoLocationOutline /> <a href="#">EURO_Maghreb</a>{' '}
            </li>
            {/* {FooterData.Contacts.map(item => {
              return (
                <li key={item.id}>
                  {' '}
                  <i className={item.icon}></i>{' '}
                  <a href={item.url}>{item.text}</a>{' '}
                </li>
              );
            })} */}
          </ul>
        </div>
        <div
          className="f_widget about-widget pl_50 wow fadeInLeft"
          data-wow-delay="0.4s"
        >
          <h3 className="f-title f_600 t_color f_size_18 mt_40">
            Réseaux Sociaux
          </h3>
          <div className="f_social_icon_two f_size_24 text-left mt-3">
            <a href="https://www.facebook.com/Qnoune">
              <FaFacebook />
            </a>
            <a href="https://www.linkedin.com/company/qanoune/">
              <FaLinkedin />
            </a>
            <a href="https://youtu.be/fMgNa5D6IA8">
              <FaYoutube />
            </a>
            <a href="https://www.instagram.com/_qanoune_legaltech">
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>
    </Reveal>
  );
};

export default ContactsWidget;
