import Link from 'next/link'
import React from 'react'

const authorPhoto = (avatar, avatarUrl) =>
  process.env.NEXT_PUBLIC_USE_MOCK_API === 'true'
    ? '/img/portrait-placeholder.jpg'
    : avatar?.url || avatarUrl || '/img/portrait-placeholder.jpg'

const Author = ({ account }) => {
  if (account.profession) {
    return (
      <IsProfessional
        id={account.id}
        firstName={account.firstName}
        lastName={account.lastName}
        profession={account.profession}
        description={account.description}
        avatar={account.avatar}
        avatarUrl={account.avatarUrl}
      />
    )
  } else {
    return (
      <IsAdmin
        firstName={account.firstName}
        lastName={account.lastName}
        description={account.description}
        avatar={account.avatar}
        avatarUrl={account.avatarUrl}
      />
    )
  }
}

const IsAdmin = ({ firstName, lastName, description, avatar, avatarUrl }) => {
  return (
    <div className='media post_author mt_60'>
      <img
        className='rounded-circle'
        src={authorPhoto(avatar, avatarUrl)}
        onError={(event) => {
          event.currentTarget.src = '/img/portrait-placeholder.jpg'
        }}
        width='75'
        alt='placeholder'
      />
      <div className='media-body'>
        <h5 className='f_p t_color3 f_size_18 f_500'>
          {`${firstName} ${lastName}`}
        </h5>
        <h6 className='f_p f_size_15 f_400 mb_20'>Administrateur</h6>
        <p>{description}</p>
      </div>
    </div>
  )
}
const IsProfessional = ({
  id,
  firstName,
  lastName,
  description,
  profession,
  avatar,
  avatarUrl,
}) => {
  return (
    <div className='media post_author mt_60'>
      {/* A Link takes exactly one child: both halves go inside one anchor. */}
      <Link href={`/annuaire/${id}`}>
        <a className='d-flex align-items-start'>
          <img
            className='rounded-circle'
            src={authorPhoto(avatar, avatarUrl)}
            onError={(event) => {
              event.currentTarget.src = '/img/portrait-placeholder.jpg'
            }}
            width='75'
            alt='placeholder'
          />
          <div className='media-body ml-3'>
            <h5 className='f_p t_color3 f_size_18 f_500'>
              {firstName} {lastName}
            </h5>
            <h6 className='f_p f_size_15 f_400 mb_20'>{profession}</h6>
            <p>{description}</p>
          </div>
        </a>
      </Link>
    </div>
  )
}

export default Author
