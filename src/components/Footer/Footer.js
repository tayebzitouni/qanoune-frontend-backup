import React from 'react';
import LinkWidget from './FooterWidget/LinkWidget';
import ContactsWidget from './FooterWidget/ContactsWidget';
import Reveal from 'react-reveal/Reveal';

const Footer = (props) => {
  let { FooterData, fClass } = props;
  return (
    <footer className={`footer_area footer_area_four f_bg ${fClass}`}>
      <div className='footer_top'>
        <div className='container'>
          <div className='row'>
            <Reveal effect='fadeInUp'>
              <div className='col-lg-3 col-md-3'>
                <div
                  className='f_widget company_widget wow fadeInLeft'
                  data-wow-delay='0.2s'
                >
                  <a href='index.html' className='f-logo'>
                    <img src={require('src/img/logo_qa.svg')} alt='' />
                  </a>
                  <div className='widget-wrap'>
                    <p className='f_500 f_size_15'>
                      Premier Cabinet Digital Euro-Maghreb, dédié spécifiquement
                      à l’accompagnement et à la mise en relation des
                      justiciables avec les professionnels du droit et du
                      chiffre. Bienvenue dans le droit 2.0.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
            <LinkWidget
              ftitle='Liens Utiles '
              FooterData={FooterData.About}
              mentionLegal={true}
            />
            <LinkWidget
              ftitle='Nos services'
              FooterData={FooterData.Services}
            />
            <ContactsWidget ftitle='Nous contacter' />
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
