const Avatar = ({ account }) => {
  const { image, avatar, firstName, lastName, speciality } = account
  const imageUrl = image.url || avatar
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