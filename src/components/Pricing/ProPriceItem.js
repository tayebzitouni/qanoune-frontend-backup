import React from 'react';
import ReactCardFlipper from 'react-card-flipper';

const ProPriceItem = (props) => {
  let { price, title, subtitle, image, id, services, index } = props;
  title = title.split(' ')
  const widthScreen = window.innerWidth;
  console.log("🚀 ~ ProPriceItem ~ widthScreen", widthScreen)
  return (
    <div className="col-lg-4 col-sm-12 col-sm-12" key={id}>
      <ReactCardFlipper
        height="800px"
        width="100%"
        behavior={ widthScreen < 600 ? "click" : "hover" }
        levitate={true}
      >
        <div className="price_item_pro price_item_bg_blue">
          <div className="price_item_big_title">
            <div className="number">{index + 1}</div>
            <div className="title">
              <div>{title[0]}</div>
              <div className="text-orange">{title[1]}</div>
            </div>
          </div>
        </div>
        <div className="price_item_pro">
          <div className="price_item_pro_title">
            <div className="bg_header_rounded">
              <h5 className="f_p f_size_20 f_600 t_color2 mt_10">{title.join(' ')}</h5>
              <p>{subtitle}</p>
            </div>
          </div>
          {/* <div className="price f_700 f_size_40 t_color2">
          {price}€<sub className="f_size_16 f_400">/ mo</sub>
        </div> */}
          <ul className="list-unstyled p_list text-left">
            {services.map((service, index) => (
              <li key={index}>
                <i className="ti-check"></i>
                {service}
              </li>
            ))}
          </ul>
          {/* <a href="/#" className="price_btn btn_hover">
          Start Today
        </a> */}
        </div>
      </ReactCardFlipper>
    </div>
  );
};
export default ProPriceItem;
