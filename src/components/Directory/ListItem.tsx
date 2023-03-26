import Link from 'next/link'
import { FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa'

import Specialities from '@/api/enums/specialities.enum'
import { Address } from '@/api/models/address'
import { Listing } from '@/api/models/listing'
import { capitalise } from '@/utils'

import CountryFlag from '../UI/CountryFlag'

type Props = {
  listing: Listing
}

const AddressLines = ({ addresses }: { addresses: Address[] }) => {
  const makeLine = (address: Address) => {
    const { street, city, postCode, country } = address
    return [street, city, postCode, country].filter((x) => !!x).join(', ')
  }
  return (
    <div className='addresses'>
      {addresses.map((a) => (
        <p key={a.id}>
          <FaMapMarkerAlt />
          {makeLine(a)}
        </p>
      ))}
    </div>
  )
}

const ListItem = ({ listing }: Props) => {
  const {
    id,
    avatar,
    avatarUrl,
    firstName,
    lastName,
    description,
    skills,
    speciality,
    addresses,
  } = listing
  console.log({ listing })

  const country = addresses?.[0]?.country

  const imageUrl = avatar ? avatar.url : avatarUrl

  const honorifics = speciality === Specialities.AVOCAT ? 'Maître ' :''
  const fullName = `${honorifics}${lastName}  ${firstName}`


  const URL = `/annuaire/${id}`

  return (
    <div className='listing_item'>
      <div className='listing_item_avatar'>
        <Link href={URL}>
          <img
            src={imageUrl || '/img/portrait-placeholder.jpg'}
            alt={fullName}
            className="pointer"
          />
        </Link>
      </div>

      <div className='listing_item_content'>
        <div className='listing_header'>
          <h5>{capitalise(fullName)}&nbsp;|&nbsp;{capitalise(speciality)}</h5>
          {country && <CountryFlag country={country} />}
        </div>

        <p className='desc'>{description}</p>
        <AddressLines addresses={addresses} />
        <div className='listing_item_footer'>
          <ul className='listing_skills'>
            {skills && skills.length
              ? skills
                  .slice(0, 3)
                  .map((skill, index) => (
                    <li key={index}> {skill.displayName} </li>
                  ))
              : ''}
            {skills.length > 3 && <li>. . .</li>}
          </ul>
          <Link href={URL}>
            <a className='listing_see_more'>
              Voir Détails &nbsp; <FaArrowRight />
            </a>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ListItem
