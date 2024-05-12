import React from 'react'

import PriceData from './PriceData'
import PriceItem from './PriceItem'

const PriceList = () => {
  return (
    <div className='row'>
      {PriceData.Plans.map((item) => (
        <PriceItem
          key={item.id}
          price={item.price}
          title={item.title}
          subtitle={item.subtitle}
          services={item.services}
        />
      ))}
    </div>
  )
}
export default PriceList
