import React from 'react'
import { FaMapMarkerAlt } from 'react-icons/fa'

import { Address } from '@/api/models/address'

type Props = {
  address: Address
}
const Address = ({ address}: Props) => (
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
        <h6>{address.country}</h6>
      </div>
      <div className='col-md-6 info_item'>
        <p>Ville</p>
        <h6>{address.city}</h6>
      </div>
      <div className='col-md-6 info_item'>
        <p>Rue</p>
        <h6>{address.street}</h6>
      </div>
      <div className='col-md-6 info_item'>
        <p>Code postal</p>
        <h6>{address.postCode}</h6>
      </div>
    </div>
  </>
)

export default Address
