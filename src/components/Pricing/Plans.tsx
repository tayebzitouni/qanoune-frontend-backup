import React from 'react'

import productFactory from '@/api/factories/productFactory'

import PriceItem from './PriceItem'

const PriceList = () => {
  return (
    <div className='row'>
      {productFactory.buildList(6).map((item) => (
        <PriceItem
          key={item.id}
          product={item}
        />
      ))}

    </div>
  )
}
export default PriceList