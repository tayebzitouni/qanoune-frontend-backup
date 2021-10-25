import React, { Component } from 'react';
import PriceItem from './PriceItem';
import PriceData from './PriceData';

const PriceList = () => {
  return (
    <div className="row">
      {PriceData.Plans.map(item => (
        <PriceItem
          id={item.id}
          price={item.price}
          title={item.title}
          subtitle={item.subtitle}
          image={item.image}
          services={item.services}
          isPopular={item.isPopular}
        />
      ))}
    </div>
  );
};
export default PriceList;
