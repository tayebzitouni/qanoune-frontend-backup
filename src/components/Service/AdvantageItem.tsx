import React from 'react';

interface AdvantageItemProps {
  title: string;
  description: string;
  image: string;
}

const AdvantageItem: React.FC<AdvantageItemProps> = ({ title, description, image }) => (
  <div className='col-lg-4 col-md-6 col-sm-12 mb-5'>
    <div className='service_item'>
      <h4 className='f_600 l_height28 mb_20'>
        <img
          className='illustration'
          src={`/img/icons/${image}`}
          width='50'
          alt={title}
        />
        {title}
      </h4>
      <p>{description}</p>
    </div>
  </div>
);

export default AdvantageItem;
