import React from 'react'

import { Listing } from '@/api/models/listing'
import BookingWidget from '@/components/Booking/BookingWidget'
import { BOOKING_FROM_PROFILE_ENABLED } from '@/components/Booking/config'

import Avatar from './Profile/Avatar'
import Description from './Profile/Description'
import Localisation from './Profile/Localisation'
import Personal from './Profile/Personal'
import Professional from './Profile/Professional'

type Props = {
  listing: Listing
}
const DirectoryPage = ({ listing }: Props) => {
  const { description, addresses, firstName, lastName } = listing

  return (
    <section className='service_details_area sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-4 pr_30'>
            <Avatar listing={listing} />
            {description && <Description description={description} />}
          </div>
          <div className='col-lg-8'>
            <div className='job_info account_info'>
              <div className='sec_title'>
                <Personal person={listing} />
                {addresses?.map((x) => <Localisation address={x} key={x.id} />)}

                <Professional listing={listing} />
              </div>
            </div>

            {BOOKING_FROM_PROFILE_ENABLED && (
              <BookingWidget
                professionalId={listing.id}
                professionalName={`${firstName} ${lastName}`.trim()}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
export default DirectoryPage
