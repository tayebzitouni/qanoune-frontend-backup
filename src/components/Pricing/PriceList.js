import React from 'react'
import PriceItem from './PriceItem'

const PriceList = ({ clientPlans }) => {
  return (
    <div className='row m-5'>
      {clientPlans && clientPlans.length
        ? clientPlans.map((plan, index) => (
            <PriceItem
              key={`plan-${index}`}
              plan={plan}
              sClass={plan.isPublished ? '' : 'blur'}
            />
          ))
        : null}
    </div>
  )
}
export default PriceList
