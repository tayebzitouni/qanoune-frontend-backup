import React from 'react'
import PriceItem from './PriceItem'
import PriceData from './PriceData'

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
