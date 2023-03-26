
import { Listing } from '@/api/models/listing'

import Address from './Profile/Address'
import Avatar from './Profile/Avatar'
import Description from './Profile/Description'
import Personal from './Profile/Personal'
import Professional from './Profile/Professional'

type Props = {
  listing: Listing
}
const DirectoryPage = ({ listing }: Props) => {
  const {
    description,
    addresses,
  } = listing
  console.log({listing});
  
  return (
    <section className='service_details_area sec_pad'>
      <div className='container'>
        <div className='row'>
          <div className='col-lg-4 pr_30'>
            <Avatar listing={listing} />
            {description &&  <Description description={description} /> }
          </div>
          <div className='col-lg-8'>
            <div className='job_info account_info'>
              <div className='sec_title'>
                <Personal person={listing} />
                {addresses?.map((x) => (
                  <Address address={x} key={x.id} />
                ))}

                <Professional listing={listing} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
export default DirectoryPage
