import React, { Component } from 'react';
import LinkWidget from './FooterWidget/LinkWidget';
import ContactsWidget from './FooterWidget/ContactsWidget';
import Reveal from 'react-reveal/Reveal';
// import { Link } from 'react-router-dom';
// import { FaFacebook, FaLinkedin, FaWhatsapp } from 'react-icons/fa';

const FooterTwo = props => {
  let { FooterData, fClass } = props;
  return (
    <footer className={`footer_area footer_area_four f_bg ${fClass}`}>
      <div className="footer_top">
        <div className="container">
          <div className="row">
            {FooterData.CompanyWidget.map(widget => {
              return (
                <Reveal effect="fadeInUp" key={widget.id}>
                  <div className="col-lg-3 col-md-3">
                    <div
                      className="f_widget company_widget wow fadeInLeft"
                      data-wow-delay="0.2s"
                    >
                      <a href="index.html" className="f-logo">
                        <img src={require('src/img/logo_qa.svg')} alt="" />
                      </a>
                      <div className="widget-wrap">
                        <p className="f_500 f_size_15">
                          Premier Cabinet Digital Euro-Maghreb, dédié
                          spécifiquement à l’accompagnement et à la mise en
                          relation  des  justiciables avec les professionnels du
                          droit et du chiffre. Bienvenue dans le droit 2.0. 
                        </p>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
            <LinkWidget
              ftitle="Liens Utiles "
              FooterData={FooterData.About}
              mentionLegal={true}
            />
            <LinkWidget
              ftitle="Nos services"
              FooterData={FooterData.Services}
            />
            <ContactsWidget ftitle="Nous contacter" FooterData={FooterData} />
          </div>
        </div>
      </div>
      {/* <div className="footer_bottom">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-5 col-sm-6">
              <p className="mb-0 f_400">{FooterData.copywrite}</p>
            </div>
            <div className="col-lg-4 col-md-3 col-sm-6">
              <div className="f_social_icon_two text-center">
                <a href="https://www.facebook.com/Qnoune">
                  <FaFacebook />
                </a>
                <a href="https://www.linkedin.com/company/qanoune/">
                  <FaLinkedin />
                </a>
                <a href="https://api.whatsapp.com/send?phone=213795559302">
                  <FaWhatsapp />
                </a>
              </div>
            </div>
            <div className="col-lg-4 col-md-4 col-sm-12">
              <ul className="list-unstyled f_menu text-right">
                <li>
                  <Link to="/Terms">Charte des Professionnels Partners</Link>
                </li>
                <li>
                  <Link to="/Conditions">CGU</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div> */}
    </footer>
  );
};
export default FooterTwo;
