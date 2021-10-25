import React from 'react';

const AdvantageItem = props => {
  let { title, description, image } = props;
  return (
    <div className="col-lg-4 col-md-6 col-sm-12 mb-5">
      <div className="service_item">
        <h4 className="f_600 l_height28 mb_20">
          <img className="width_50" src={require(`src/img/icons/${image}`)} width="50" />
          {title}
        </h4>
        <p>{description}</p>
        {/* <img
          className="advantage-img float-right"
          src={require(`src/img/avantages/${image}`)}
          alt=""
        /> */}
      </div>
    </div>
  );
};
export default AdvantageItem;
