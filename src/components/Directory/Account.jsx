import Head from 'next/head'
import React, { useEffect } from 'react'

import Address from './Profile/Address'
import Avatar from './Profile/Avatar'
import Description from './Profile/Description'
import Personal from './Profile/Personal'
import Professional from './Profile/Professional'
import Preloader from '../UI/Preloader'

const Account = ({
  getAccount,
  incrementPhoneClick,
  incrementVisit,
  account,
  pid,
}) => {
  // TODO : use HELMET
  const title = account
    ? account.lastName + ' ' + account.firstName + ' | ' + account.profession
    : 'Annuaires Professionnel'

  useEffect(() => {
    incrementVisit(pid)
    getAccount(pid)
  }, [getAccount, incrementVisit, pid])

  return account ? (
    <>
      <Head>
        <title>{title}</title>
        <meta property='og:description' content='Professionnel' />
        <meta property='twitter:description' content='Professionnel' />
        <meta property='twitter:image' content={account.avatar} />
        <meta property='og:image' content={account.avatar} />
        <meta property='twitter:card' content='summary_large_image' />
      </Head>
      <section className='service_details_area sec_pad'>
        <div className='container'>
          <div className='row'>
            <div className='col-lg-4 pr_30'>
              <Avatar account={account} />
              {account.description ? (
                <Description description={account.description} />
              ) : (
                ''
              )}
            </div>
            <div className='col-lg-8'>
              <div className='job_info account_info'>
                <div className='sec_title'>
                  <Personal
                    fullName={account.lastName + ' ' + account.firstName}
                    phone={account.phone}
                    email={account.email}
                    accountId={account.id}
                    incrementPhoneClick={incrementPhoneClick}
                  />
                  <Address
                    country={account.addresses[0].country}
                    region={account.addresses[0].city}
                    city={account.addresses[0].street}
                    zipcode={account.addresses[0].zipcode}
                  />
                  <Professional
                    profile={account.profession}
                    skills={account.skills}
                    description={account.description}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  ) : (
    <Preloader />
  )
}

export default Account
