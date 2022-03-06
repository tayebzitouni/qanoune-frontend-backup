import React from 'react'
import { FaMapMarkerAlt } from 'react-icons/fa'

const AddressInfos = ({ country, region, city, zipcode }) => (
  <>
    <div className='info_head'>
      <h6 className='f_p f_600 f_size_18 t_color3'>
        <FaMapMarkerAlt />
        &nbsp; Adresse du Professionnel
      </h6>
    </div>
    <div className='row'>
      <div className='col-md-6 info_item'>
        <p>Pays</p>
        <h6>{country}</h6>
      </div>
      <div className='col-md-6 info_item'>
        <p>Ville</p>
        <h6>{region || region}</h6>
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
)
export default AddressInfos
