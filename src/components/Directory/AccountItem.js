import React from 'react'
import { Link } from 'react-router-dom'
import CountryFlag from '../UI/CountryFlag'

const AccountItem = ({ account }) => {
  const {
    id,
    imageUrl,
    avatar,
    firstName,
    lastName,
    description,
    skills,
    profession,
  } = account
  const address = account.addresses.length ? account.addresses[0] : false
  const country = address ? address.countryCode : false

  const fullName =
    lastName.includes('Maitre') || lastName.includes('Maître')
      ? `${lastName}  ${firstName}`
      : `Maître ${lastName}  ${firstName}`

  return (
    <div className='f_300 account_item'>
      <div className='account_item_avatar'>
        <img
          src={avatar || imageUrl || '/img/portrait-placeholder.jpg'}
          alt={fullName}
        />
      </div>

      <div className='f_300 account_item_content'>
        <Link to={`Account/${id}`}>
          <h5 className='f_p t_color3'>
            {fullName}
            <span className='profession'>{profession}</span>
            {country ? <CountryFlag countryCode={country} /> : null}
          </h5>
        </Link>
        <p className='desc'>
          {description || (
            <span className='text_light_50'>Description non mentionnée</span>
          )}
        </p>
        <p>
          <i className='fa fa-map-marker-alt'></i>
          {address ? (
            ` ${address.street} ${address.regionCode} `
          ) : (
            <span className='text_light_50'>Adresse non mentionnée</span>
          )}
          {address.zipcode || ''}
        </p>
        <div className='account_item_footer'>
          <ul className='account_skills'>
            {skills && skills.length
              ? skills.map((skill, index) => (
                  <li key={index}> {skill.displayName} </li>
                ))
              : ''}
          </ul>
          <Link to={`Account/${id}`} className='learn_btn_two'>
            Voir Détails <i className='ti-arrow-right'></i>
          </Link>
        </div>
      </div>
    </div>
  )
}
export default AccountItem
