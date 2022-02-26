import React from 'react'

const CountryFlag = ({countryCode}) => {
    const isoCode = countryCode.length <= 3 ? countryCode.toUpperCase() : countryCode.toLowerCase()
    return (
        <span className='country_flag'>
          <img src={`/img/flags/${isoCode}.png`} alt={countryCode} />
        </span>
    )
}

export default CountryFlag