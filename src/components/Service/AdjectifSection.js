import React, { Component } from 'react';
import AdjectifItem from './AdjectifItem';
import ServiceData from './ServiceData';

const AdjectifSection = props => {
  return (
    <section className="prototype_service_info mb-5">
      <div className="container ">
        <div className="hosting_title">
          <h2 className="f_size_30 f_400 t_color3 l_height45 text-center mb_90">
            Valeurs <b>Qanoune</b>
          </h2>
        </div>

        <div className="row p_service_info">
          {ServiceData.Adjectifs.map(item => {
            return (
              <AdjectifItem
                title={item.title}
                description={item.description}
                icon={item.icon}
                rclass={item.rclass}
                iclass={item.iclass}
                key={item.id}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
export default AdjectifSection;
