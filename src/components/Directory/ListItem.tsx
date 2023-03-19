import Link from 'next/link'
import { FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa'

import { Listing } from '@/api/models/listing'

import SkillList from './SkillList'
import CountryFlag from '../UI/CountryFlag'

type Props = {
  listing: Listing
}
const ListItem = ({ listing }: Props) => {
  const {
    id,
    image,
    avatarUrl: avatar,
    firstName,
    lastName,
    description,
    skills,
    speciality,
    addresses,
  } = listing

  const addressLine = (address) => {
    const usableAddress = [address.street, address.city, address.postCode]
      .filter((x) => !!x)
      .join(', ')
    return (
      <p key={address.id}>
        <FaMapMarkerAlt />
        {usableAddress}
      </p>
    )
  }
  const country = addresses?.[0].country

  const imageUrl = image.url || avatar

  const fullName = `${lastName}  ${firstName}`

  const URL = `/annuaire/${id}`
  
  return (
    <div className='listing_item'>
      <div className='listing_item_avatar'>
        <Link href={URL}>
          <img
            src={imageUrl || '/img/portrait-placeholder.jpg'}
            alt={fullName}
          />
        </Link>
      </div>

      <div className='listing_item_content'>
        <div className='listing_header'>
          <Link href={URL}>{fullName}</Link>
          <Link href={URL}>{speciality}</Link>
          {country && <CountryFlag country={country} />}
        </div>

        <p className='desc'>{description}</p>
        {addresses?.map(addressLine)}
        <div className='listing_item_footer'>
          <ul className='listing_skills'>
            {skills && skills.length
              ? skills.slice(0, 3).map((skill, index) => (
                  <li key={index}> {skill.displayName} </li>
                ))
              : ''}
                  {skills.length > 3 && (<li>. . .</li>)}
          </ul>
          <Link href={URL}>
            <a className='learn_btn_two'>
              Voir Détails &nbsp; <FaArrowRight />
            </a>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ListItem
