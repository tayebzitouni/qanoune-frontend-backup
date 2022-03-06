import React from 'react'

const CountryFlag = ({ country }) => {
  const isoCode =
    country.length <= 3 ? country.toUpperCase() : country.toLowerCase()
  return (
    <span className='country_flag'>
      <img src={`/img/flags/${isoCode}.png`} alt={country} />
    </span>
  )
}

export default CountryFlag
