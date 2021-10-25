import React, { Component } from 'react';
import PriceItem from './PriceItem';
import PriceData from './PriceData';

const PriceList = ({ clientPlans }) => {
  console.log("🚀 ~ PriceList ~ clientPlans", clientPlans)
  // const sortClientPlans = clientPlans && clientPlans.length ? clientPlans.sort((a, b) => a- b) : [];
  // console.log("🚀 ~ PriceList ~ sortClientPlans", sortClientPlans)
  return (
    <>
      <div className="row m-5">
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
