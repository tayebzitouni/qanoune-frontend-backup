import React from 'react';

import ContactsWidget from './ContactsWidget';
import LinkWidget from './LinkWidget';

interface FooterLink {
  id: number;
  url: string;
  text: string;
}

const About: FooterLink[] = [
  {
    id: 3,
    url: '/guides',
    text: 'Guides juridiques',
  },
  {
    id: 4,
    url: '/termes',
    text: 'Charte Cabinet',
  },
  {
    id: 4,
    url: '/',
    text: 'Avis clients',
  },
  {
    id: 5,
    url: '/conditions',
    text: 'CGU/CGC',
  },
];

const Services: FooterLink[] = [
  {
    id: 2,
    url: '/service',
    text: 'E-consult',
  },
  {
    id: 3,
    url: '/service',
    text: 'E-orientation',
  },
  {
    id: 4,
    url: '/service',
    text: 'Abonnements',
  },
];

const Footer: React.FC = () => {
  return (
    <footer className={`footer_area footer_area_four f_bg `}>
      <div className='footer_top'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-3 col-md-3'>
              <div
                className='f_widget company_widget wow fadeInLeft'
                data-wow-delay='0.2s'
              >
                <a href='index.html' className='f-logo'>
                  <img src={'/img/logo_qa.svg'} alt='' />
                </a>
                <div className='widget-wrap'>
                  <p className='f_500 f_size_15'>
                    Premier Cabinet Digital Euro-Maghreb, dédié spécifiquement à
                    l’accompagnement et à la mise en relation des justiciables
                    avec les professionnels du droit et du chiffre. Bienvenue
                    dans le droit 3.0
                  </p>
                </div>
              </div>
            </div>
            <LinkWidget ftitle='Liens Utiles ' FooterData={About} mentionLegal={true} />
            <LinkWidget ftitle='Nos e-services' FooterData={Services} mentionLegal={false}/>
            <ContactsWidget ftitle='Nous contacter' />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
