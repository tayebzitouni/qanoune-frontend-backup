import React, { Component } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Sticky from 'react-stickynode';
import { Navbar, NavDropdown } from 'react-bootstrap';

class CustomNavbar extends Component {
  render() {
    var { mClass, nClass, cClass, slogo, hbtnClass } = this.props;
    return (
      <Sticky top={0} innerZ={9999} activeClass='navbar_fixed'>
        <header className='header_area'>
          <Navbar
            collapseOnSelect
            expand='lg'
            className={`navbar navbar-expand-lg menu_one ${mClass}`}
          >
            <div className={`container ${cClass}`}>
              <Link className={`navbar-brand ${slogo}`} to='/'>
                <img
                  src={require('src/img/logo_qa_white.svg')}
                  alt='qanoune logo'
                />
                <img src={require('src/img/logo_qa.svg')} alt='qanoune logo' />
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
                <ul className={`navbar-nav menu ml-auto ${nClass}`}>
                  <li className='nav-item'>
                    <NavLink
                      to='/Annuaire'
                      title='Annuaire'
                      className='nav-link'
                    >
                      Annuaire
                    </NavLink>
                  </li>
                  <li className='nav-item'>
                    <NavLink
                      to='/Service'
                      title='Services'
                      className='nav-link'
                    >
                      Nos Services
                    </NavLink>
                  </li>

                  <NavDropdown
                    title={'Documentation'}
                    id='collasible-nav-dropdown'
                    renderMenuOnMount={true}
                    className='nav-item dropdown submenu'
                  >
                    <li className='nav-item'>
                      <NavLink to='/guides-juridiques' className='nav-link'>
                        Guides juridiques
                      </NavLink>
                    </li>
                    <li className='nav-item'>
                      <NavLink to='/Webinar' className='nav-link'>
                        Webinaires
                      </NavLink>
                    </li>
                  </NavDropdown>

                  <li className='nav-item'>
                    <NavLink
                      title='Paiement'
                      className='nav-link'
                      to='/ServiceOffer'
                    >
                      Paiement
                    </NavLink>
                  </li>
                  <li className='nav-item'>
                    <NavLink title='FAQ' className='nav-link' to='/FAQ'>
                      FAQ
                    </NavLink>
                  </li>
                </ul>
                <a className={`btn_get btn_hover ${hbtnClass}`} href='/Login'>
                  Vous êtes un <b>professionnel ?</b>
                </a>
              </Navbar.Collapse>
            </div>
          </Navbar>
        </header>
      </Sticky>
    );
  }
}

export default CustomNavbar;
