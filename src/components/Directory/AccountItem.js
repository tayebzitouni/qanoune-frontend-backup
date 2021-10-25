import React, { Component } from 'react';
import Reveal from 'react-reveal';
import { Link } from 'react-router-dom';

import { Helmet } from 'react-helmet';

const AccountItem = ({ account }) => {
  const {
    id,
    imageUrl,
    avatar,
    firstName,
    lastName,
    description,
    skills,
    profession
  } = account;
  const address = account.addresses.length ? account.addresses[0] : '';
  const country = address ? address.countryCode : '';
  // const countryEncoded = country ? country
  //   .normalize('NFD')
  //   .replace(/[\u0300-\u036f]/g, '') : '';

  const fullName =
    lastName.includes('Maitre') || lastName.includes('Maître')
      ? `${lastName}  ${firstName}`
      : `Maître ${lastName}  ${firstName}`;

  return (
    <Reveal top>
      <Helmet>
        <title>{fullName ? `${fullName}` : 'Annuaires Professionnel'}</title>
        <meta name="description" content={'Annuaires Professionnel'} />
      </Helmet>
      <h1 style={{ display: 'none' }}>Annuaires Professionnel</h1>
      <div className="f_300 account_item">
        <div className="account_item_avatar">
          <img
            src={
              avatar || imageUrl || require('src/img/portrait-placeholder.jpg')
            }
          />
        </div>

        <div className="f_300 account_item_content">
          <Link to={`Account/${id}`}>
            <h5 className="f_p t_color3">
              {fullName}
              <span className="profession">{profession}</span>
              {country && country.length < 5 ? (
                <span className="country_flag">
                  <img
                    src={require(`src/img/flags/${country.toLowerCase()}.png`)}
                  />
                </span>
              ) : (
                ''
              )}
            </h5>
          </Link>
          <p className="desc">
            {description || (
              <span className="text_light_50">Description non mentionnée</span>
            )}
          </p>
          <p>
            <i className="fa fa-map-marker-alt"></i>
            {address ? (
              ` ${address.street} ${address.regionCode} `
            ) : (
              <span className="text_light_50">Adresse non mentionnée</span>
            )}
            {address.zipcode || ''}
          </p>
          <div className="account_item_footer">
            <ul className="account_skills">
              {skills && skills.length
                ? skills.map((skill, index) => (
                    <li key={index}> {skill.displayName} </li>
                  ))
                : ''}
            </ul>
            <Link to={`Account/${id}`} className="learn_btn_two">
              Voir Détails <i className="ti-arrow-right"></i>
            </Link>
          </div>
        </div>
      </div>
    </Reveal>
  );
};
export default AccountItem;
