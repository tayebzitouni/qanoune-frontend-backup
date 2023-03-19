import { Listing } from "@/api/models/listing"

type Props = {
  listing: Listing
}
const Avatar = ({ listing }: Props) => {
  const { avatar, avatarUrl, firstName, lastName, speciality } = listing
  const imageUrl = avatar.url || avatarUrl
  return (
    <div className='job_info account_info'>
      <div className='sec_title text-center'>
        <img
          src={imageUrl}
          className='img_rounded'
          height='170'
          width='170'
          alt='avatar'
        />
        <h4> {lastName}, </h4>
        <h5>
          <em>{firstName}</em>
        </h5>
        <h6> {speciality} </h6>
      </div>
    </div>
  )
}
export default Avatar