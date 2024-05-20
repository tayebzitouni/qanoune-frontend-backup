import React from 'react'

import { Product } from '@/api/models/product'

import PriceItem from './PriceItem'

type Props = {
  products: Product[]
}

const PriceList = ({ products }: Props) => {
  return (
    <div className='row m-5'>
      {products && products.length
        ? products.map((product, index) => (
            <PriceItem
              key={`product-${index}`}
              product={product}
              sClass={product.live ? '' : 'blur'}
            />
          ))
        : null}
    </div>
  )
}
export default PriceList
