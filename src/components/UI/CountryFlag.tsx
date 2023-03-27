import React from 'react'

type Props = {
  country: string
}
const CountryFlag = ({ country }: Props) => {
  return (
    <span className='country_flag'>
      <img src={`/img/flags/${country.toLowerCase()}.png`} alt={country} />
    </span>
  )
}

export default CountryFlag
