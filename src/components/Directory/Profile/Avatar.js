const Avatar = ({ account }) => {
  let { avatar, firstName, lastName, profession } = account
  return (
    <div className='job_info account_info'>
      <div className='sec_title text-center'>
        <img
          src={avatar}
          className='img_rounded'
          height='170'
          width='170'
          alt='avatar'
        />
        <h4> {lastName}, </h4>
        <h5>
          <em>{firstName}</em>
        </h5>
        <h6> {profession} </h6>
      </div>
    </div>
  )
}
export default Avatar
