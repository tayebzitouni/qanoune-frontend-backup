import Link from 'next/link';
import React from 'react';

import { Profession } from '@/api/models/common';
import { Person } from '@/api/models/person';


interface AuthorProps extends Person{
  description?: string;
  profession?: Profession;
}

const Author = ({ id, firstName, lastName, email, phoneNumber, profession, description, avatar }: AuthorProps) => {
  if (profession) {
    return (
      <IsProfessional
        id={id}
        firstName={firstName}
        lastName={lastName}
        email={email}
        phoneNumber={phoneNumber}
        profession={profession}
        description={description}
        avatar={avatar}
      />
    );
  } else {
    return (
      <IsAdmin
        firstName={firstName}
        lastName={lastName}
        email={email}
        phoneNumber={phoneNumber}
        description={description}
        avatar={avatar}
      />
    );
  }
};


const IsAdmin = ({ firstName, lastName, description, avatar }: AuthorProps) => {
  return (
    <div className='media post_author mt_60'>
      <img
        className='rounded-circle'
        src={avatar.url || '/img/portrait-placeholder.jpg'}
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
  );
};



const IsProfessional = ({ id, firstName, lastName,  profession, avatar, description }: AuthorProps) => {
  return (
    <div className='media post_author mt_60'>
      <Link href={`/annuaire/${id}`}>
        <img
          className='rounded-circle'
          src={avatar.url || '/img/portrait-placeholder.jpg'}
          width='75'
          alt='placeholder'
        />
        <div className='media-body'>
          <h5 className='f_p t_color3 f_size_18 f_500'>
            {firstName} {lastName}
          </h5>
          <h6 className='f_p f_size_15 f_400 mb_20'>{profession.displayName}</h6>
          <p>{description}</p>
        </div>
      </Link>
    </div>
  );
};

export default Author;
