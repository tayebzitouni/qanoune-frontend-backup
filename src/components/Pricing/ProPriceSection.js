import React from 'react';
import ProPriceItem from './ProPriceItem';
import SectionTitle from '../Section/SectionTitle';

const ProPriceSection = ({ title, subtitle, PriceData, tClass }) => {
  return (
    <section className='price_area sec_pad'>
      <div className='container custom_container p0'>
        <SectionTitle
          sClass='hosting_title text-center'
          Title={title}
          TitleP={subtitle}
          tClass={tClass}
        />
        <div className='price_content'>
          <div className='row m-5'>
            {PriceData?.ProPlans.map((item, index) => (
              <ProPriceItem
                id={item.id}
                key={item.id}
                index={index}
                price={item.price}
                title={item.title}
                subtitle={item.subtitle}
                image={item.image}
                services={item.services}
                isPopular={item.isPopular}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
export default ProPriceSection;
