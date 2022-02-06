import React from 'react';
import countries from 'src/utils/countries';

const AddressInfos = (props) => {
  let { country, region, city, zipcode } = props;

  let countryName = countries.getCountry(country).countryName || '';
  let regionName = countries.getRegion(country, region).name || '';

  return (
    <>
      <div className='info_head'>
        <i className='ti-location-pin'></i>
        <h6 className='f_p f_600 f_size_18 t_color3'>
          Adresse du Professionnel
        </h6>
      </div>
      <div className='row'>
        <div className='col-md-6 info_item'>
          <p>Pays</p>
          {/* <h6>{wilaya}</h6> */}
          <h6>{countryName}</h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Ville</p>
          {/* <h6>{ville}</h6> */}
          <h6>{regionName || region}</h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Rue</p>
          <h6>{city}</h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Code postal</p>
          <h6>{zipcode}</h6>
        </div>
      </div>
    </>
  );
};
export default AddressInfos;
