import React from 'react';
import PriceItem from './PriceItem';

const PriceList = ({ clientPlans }) => {
  return (
    <>
      <div className='row m-5'>
        {clientPlans && clientPlans.length
          ? clientPlans.map((plan, index) => (
              <PriceItem
                key={plan.id}
                plan={plan}
                sClass={plan.isPublished ? '' : 'blur'}
                index={index}
                isPopular={false}
              />
            ))
          : ''}
      </div>
    </>
  );
};
export default PriceList;
