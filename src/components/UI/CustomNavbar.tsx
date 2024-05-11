import Link from 'next/link';
import React from 'react';
import { Navbar, NavDropdown } from 'react-bootstrap';
import Sticky from 'react-stickynode';

import NavLink from '../NavLink';

interface CustomNavbarProps {
  mClass: string;
  nClass: string;
  cClass?: string;
  slogo: string;
  hbtnClass?: string;
}

const CustomNavbar: React.FC<CustomNavbarProps> = ({ mClass, nClass, cClass, slogo, hbtnClass }) => {
  return (
    <Sticky top={0} innerZ={9999} activeClass='navbar_fixed'>
      <header className='header_area'>
        <Navbar
          collapseOnSelect
          expand='lg'
          className={`navbar navbar-expand-lg menu_one ${mClass || ''}`}
        >
          <div className={`container ${cClass || ''}`}>
            <Link href='/'>
              <a className={`navbar-brand ${slogo || ''}`}>
                <img src={'/img/logo_qa_white.svg'} alt='qanoune logo' />
                <img src={'/img/logo_qa.svg'} alt='qanoune logo' />
              </a>
            </Link>

            <Navbar.Toggle>
              <span className='menu_toggle'>
                <span className='hamburger'>
                  <span></span>
                  <span></span>
                  <span></span>
                </span>
                <span className='hamburger-cross'>
                  <span></span>
                  <span></span>
                </span>
              </span>
            </Navbar.Toggle>

            <Navbar.Collapse
              className='collapse navbar-collapse'
              id='responsive-navbar-nav'
            >
              <ul className={`navbar-nav menu ml-auto ${nClass || ''}`}>
                <li className='nav-item'>
                  <NavLink
                    href='/annuaire'
                    title='Annuaire'
                    className='nav-link'
                  >
                    Annuaire
                  </NavLink>
                </li>
                <li className='nav-item'>
                  <NavLink
                    href='/service'
                    title='Services'
                    className='nav-link'
                  >
                    E-services
                  </NavLink>
                </li>

                <NavDropdown
                  title={'Documentation'}
                  id='collasible-nav-dropdown'
                  renderMenuOnMount={true}
                  className='nav-item dropdown submenu'
                >
                  <li className='nav-item'>
                    <NavLink href='/guides' className='nav-link'>
                      Guides juridiques
                    </NavLink>
                  </li>
                  <li className='nav-item'>
                    <NavLink href='/webinar' className='nav-link'>
                      Webinaires
                    </NavLink>
                  </li>
                </NavDropdown>

                <li className='nav-item'>
                  <NavLink
                    title='Réservation'
                    className='nav-link'
                    href='/offre-de-service'
                  >
                    Réservation
                  </NavLink>
                </li>
                <li className='nav-item'>
                  <NavLink title='FAQ' className='nav-link' href='/faq'>
                    FAQ
                  </NavLink>
                </li>
              </ul>
              <Link href='/login'>
                <a className={`btn_get btn_hover ${hbtnClass || ''}`}>
                  Vous êtes un <b>professionnel ?</b>
                </a>
              </Link>
            </Navbar.Collapse>
          </div>
        </Navbar>
      </header>
    </Sticky>
  );
};

export default CustomNavbar;
