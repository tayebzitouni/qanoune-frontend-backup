import React from 'react'
import { FaBriefcase } from 'react-icons/fa'

import { Listing } from '@/api/models/listing'
import { capitalise } from '@/utils'

type Props = {
  listing: Listing
}
const Professional = ({ listing }: Props) => {
  let { speciality, skills } = listing
  return (
    <>
      <div className='info_head'>
        <h6 className='f_p f_600 f_size_18 t_color3'>
          <FaBriefcase /> &nbsp; Informations Professionnelles
        </h6>
      </div>
      <div className='row'>
        <div className='col-md-6 info_item'>
          <span>Profile: </span>
          <span className='f_600 f_size_18'>{capitalise(speciality)} </span>
        </div>
        <div className='col-md-12 info_item'>
          <p>Compétences</p>
          <ul className='listing_skills margin_skill'>
            {skills.map((skill, index) => (
              <li key={index}>{skill.displayName}</li>
            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default Professional
