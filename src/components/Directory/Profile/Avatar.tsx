import { Listing } from '@/api/models/listing'
import { capitalise } from '@/utils'

type Props = {
  listing: Listing
}
const Avatar = ({ listing }: Props) => {
  const { avatar, avatarUrl, firstName, lastName, speciality } = listing
  const imageUrl = avatar ? avatar.url : avatarUrl
  return (
    <div className='job_info account_info'>
      <div className='sec_title text-center'>
        {imageUrl && (
          <img
            src={imageUrl}
            className='img_rounded'
            height='170'
            width='170'
            alt='avatar'
          />
        )}
        <h4> {lastName.toUpperCase()}, </h4>
        <h5>
          <em>{capitalise(firstName)}</em>
        </h5>
        <hr />
        <h6> {capitalise(speciality)} </h6>
      </div>
    </div>
  )
}
export default Avatar
