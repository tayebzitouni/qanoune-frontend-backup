import React, { Component } from 'react';
import { Link, NavLink } from 'react-router-dom';
import Sticky from 'react-stickynode';

class CustomNavbar extends Component {
  render() {
    var { mClass, nClass, cClass, slogo, hbtnClass } = this.props;
    return (
      <Sticky top={0} innerZ={9999} activeClass="navbar_fixed">
        <header className="header_area">
          <nav className={`navbar navbar-expand-lg menu_one ${mClass}`}>
            <div className={`container ${cClass}`}>
              <Link className={`navbar-brand ${slogo}`} to="/">
                <img src={require('src/img/logo_qa_white.svg')} alt="qanoune logo" />
                <img src={require('src/img/logo_qa.svg')} alt="qanoune logo" />
              </Link>
              <button
                className="navbar-toggler collapsed"
                type="button"
                data-toggle="collapse"
                data-target="#navbarSupportedContent"
                aria-controls="navbarSupportedContent"
                aria-expanded="false"
                aria-label="Toggle navigation"
              >
                <span className="menu_toggle">
                  <span className="hamburger">
                    <span></span>
                    <span></span>
                    <span></span>
                  </span>
                  <span className="hamburger-cross">
                    <span></span>
                    <span></span>
                  </span>
                </span>
              </button>

              <div
                className="collapse navbar-collapse"
                id="navbarSupportedContent"
              >
                <ul className={`navbar-nav menu ml-auto ${nClass}`}>
                  {/* <li className="nav-item">
                        <NavLink exact title="Home" className="nav-link" to="/">
                          Présentation
                        </NavLink>
                      </li> */}
                  <li className="nav-item">
                    <NavLink
                      to="/Annuaire"
                      title="Annuaire"
                      className="nav-link"
                    >
                      Annuaire
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink
                      to="/Service"
                      title="Services"
                      className="nav-link"
                    >
                      Nos Services
                    </NavLink>
                  </li>
                  {/* <li className="nav-item dropdown submenu">
                        <a
                          className="nav-link dropdown-toggle"
                          href=".#"
                          role="button"
                          data-toggle="dropdown"
                          aria-haspopup="true"
                          aria-expanded="true"
                        >
                          Nos Services
                        </a>
                        <ul className="dropdown-menu">
                          <li className="nav-item">
                            <NavLink to="/Plans" className="nav-link">
                              Abonnement
                            </NavLink>
                          </li>
                          <li className="nav-item">
                            <NavLink to="/Service" className="nav-link">
                              E-service
                            </NavLink>
                          </li>
                        </ul>
                      </li> */}

                  <li className="nav-item dropdown submenu">
                    <a
                      className="nav-link dropdown-toggle"
                      href=".#"
                      role="button"
                      data-toggle="dropdown"
                      aria-haspopup="true"
                      aria-expanded="true"
                    >
                      Documentation
                    </a>
                    <ul className="dropdown-menu">
                      <li className="nav-item">
                        <NavLink to="/guides-juridiques" className="nav-link">
                          Guides juridiques
                        </NavLink>
                      </li>
                      <li className="nav-item">
                        <NavLink to="/Webinar" className="nav-link">
                          Webinaires
                        </NavLink>
                      </li>
                    </ul>
                  </li>
                  {/* <li className="nav-item">
                        <Link title="Blog" className="nav-link" to="/Plans">
                          Abonnement
                        </Link>
                      </li> */}
                  <li className="nav-item">
                    <NavLink
                      title="Paiement"
                      className="nav-link"
                      to="/ServiceOffer"
                    >
                      Paiement
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink title="FAQ" className="nav-link" to="/FAQ">
                      FAQ
                    </NavLink>
                  </li>
                </ul>
                <a className={`btn_get btn_hover ${hbtnClass}`} href="/Login">
                  Vous êtes un <b>professionnel ?</b>
                </a>
              </div>
            </div>
          </nav>
        </header>
      </Sticky>
    );
  }
}

export default CustomNavbar;
