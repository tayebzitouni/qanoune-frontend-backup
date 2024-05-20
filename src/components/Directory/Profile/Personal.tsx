import React from 'react'
import { FaUser } from 'react-icons/fa'

import { Person } from '@/api/models/person'

type Props = {
  person: Person
}
const Personal = ({ person }: Props) => {
  return (
    <>
      <div className='info_head first'>
        <h6 className='f_p f_600 f_size_18 t_color3'>
          <FaUser />
          &nbsp; Informations personnelles
        </h6>
      </div>
      <div className='row'>
        <div className='col-md-6 info_item'>
          <p>Nom Complet</p>
          <h6>
            {person.firstName} {person.lastName}{' '}
          </h6>
        </div>
        <div className='col-md-6 info_item'>
          <p>Email</p>
          <h6>{person.email} </h6>
        </div>
      </div>
    </>
  )
}
export default Personal
