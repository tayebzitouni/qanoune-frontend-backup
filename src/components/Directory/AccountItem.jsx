import Link from 'next/link'
import { FaMapMarkerAlt, FaArrowRight } from 'react-icons/fa'

import SkillList from './SkillList'
import CountryFlag from '../UI/CountryFlag'

const AccountItem = ({ account }) => {
  const {
    id,
    imageUrl,
    avatar,
    firstName,
    lastName,
    description,
    skills,
    profession,
  } = account
  const address = account.addresses.length ? account.addresses[0] : false
  const country = address ? address.country : false

  const fullName =
    lastName.includes('Maitre') || lastName.includes('Maître')
      ? `${lastName}  ${firstName}`
      : `Maître ${lastName}  ${firstName}`

  const usableAddress = address
    ? [address.street, address.city].filter((x) => !!x).join(', ')
    : null

  const URL = `/annuaire/${id}`
  return (
    <div className='f_300 account_item'>
      <div className='account_item_avatar'>
        <Link href={URL}>
          <img
            src={avatar || imageUrl || '/img/portrait-placeholder.jpg'}
            alt={fullName}
          />
        </Link>
      </div>

      <div className='f_300 account_item_content'>
        <Link href={URL}>
          <a>
            <h5 className='f_p t_color3'>
              {fullName}
              <span className='profession'>{profession}</span>
              {country ? <CountryFlag country={country} /> : null}
            </h5>
          </a>
        </Link>
        <p className='desc'>{description || null}</p>
        <p>
          <FaMapMarkerAlt />
          &nbsp;
          {usableAddress || null}
          &nbsp;
          {address.zipcode || ''}
        </p>
        <div className='account_item_footer'>
          <SkillList skills={skills.slice(0, 3)} />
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
export default AccountItem
