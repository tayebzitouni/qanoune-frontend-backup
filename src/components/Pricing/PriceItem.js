import React from 'react';
import { Link } from 'react-router-dom';

const PriceItem = (props) => {
  let { plan, id, index, sClass, isPopular } = props;
  let planGroups = plan.planGroups;

  let displayName = plan.displayName.replace('Abonnement', '');
  console.log("🚀 ~ 11 PriceItem ~ displayName", displayName)
  let planName = displayName.substr(0,12);
  console.log("🚀 ~ PriceItem ~ planName", planName)
  let subDisplayName = displayName.substr(12,40);
  console.log("🚀 ~ PriceItem ~ subDisplayName", subDisplayName)

  return (
    <div className="col-lg-4 col-md-6 col-sm-12 mb-3" key={id}>
      <div className={`price_item`}>
        <div className="bg_header_rounded">
          <div className="plan_client_title">
            {/* <h2 className="plan_client_number">{index + 1}</h2> */}
            <h4 className="text-orange f_600 text-uppercase">
              {planName}
              <i className="f_size_18 f_300">{subDisplayName}</i>
            </h4>
            <h5 className="text-pink">{` ${plan.price} € / 12 Mois `}</h5>
          </div>
        </div>
        {/* <img src={require(`src/img/${plan.imageUrl}`)} alt="" /> */}

        {sClass ? (
          <div className="comingsoon">
            <h1>Coming Soon</h1>
          </div>
        ) : (
          ''
        )}

        <div className={sClass ? `${sClass} noselect` : ''}>
          <p className="f_p text-left t_color2 mt_20 mb-3 text-orange">
            {plan.description}
            <br />
          </p>
          {planGroups.map(planGroup => {
            return (
              <>
                <div className="plan_group_title">
                  <p>{planGroup.displayName}</p>
                </div>
                <ul className="list-unstyled p_list">
                  {planGroup.planFeatures.map(planFeature => (
                    <li key={planFeature.id}>
                      <i className="ti-check"></i>
                      {planFeature.displayName}
                    </li>
                  ))}
                </ul>
              </>
            );
          })}
          {plan.isPublished ? (
            <Link
              to="/ServiceOffer?plan=particulier"
              className=" btn_three btn_max_width btn_orange"
              style={{ boxSizing: 'border-box' }}
            >
              {/* {index !== 2 ? `S'abonner` : 'E-Consult'} */}
              J'y souscris
            </Link>
          ) : (
            ''
          )}
        </div>
      </div>
    </div>
  );
};
export default PriceItem;
