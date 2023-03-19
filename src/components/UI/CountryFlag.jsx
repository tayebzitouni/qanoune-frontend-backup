import React from 'react'

const CountryFlag = ({ country }) => {
  return (
    <span className='country_flag'>
      <img src={`/img/flags/${country}.png`} alt={country} />
    </span>
  )
}

export default CountryFlag
