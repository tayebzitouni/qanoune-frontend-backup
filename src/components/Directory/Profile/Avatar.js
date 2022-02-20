import React from 'react';

const Personal = (props) => {
  let { avatar, fullName, profile, country } = props;
  return (
    <>
      <div className='job_info account_info'>
        <div className='sec_title text-center'>
          {country ? (
            <div className='avatar_flag'>
              <img
                src={require(`src/img/flags/${
                  country.length > 3
                    ? country.toLowerCase()
                    : country.toUpperCase()
                }.png`)}
                alt={country}
              />
            </div>
          ) : null}

          <img
            src={avatar ? avatar : require('src/img/portrait-placeholder.jpg')}
            className='img_rounded'
            height='170'
            width='170'
            alt='avatar'
          />
          <h4> {fullName} </h4>
          <h6> {profile} </h6>
        </div>
      </div>
    </>
  );
};
export default Personal;
