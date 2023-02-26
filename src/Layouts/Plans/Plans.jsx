import React, { useEffect } from 'react'
import { connect } from 'react-redux'

import Features from '@/components/Features/Features'
import Footer from '@/components/Footer/Footer'
import PriceList from '@/components/Pricing/PriceList'
import Breadcrumb from '@/components/Section/Breadcrumb'
import CustomNavbar from '@/components/UI/CustomNavbar'

// import { mapStateToProps, mapDispatchToProps } from '../ServiceOffer/mapToProps'

const Plans = ({ onFetchClientPlans, clientPlans }) => {
  useEffect(() => {
    onFetchClientPlans({
      type: 'client',
      orderBy: 'price',
    })
  }, [onFetchClientPlans])

  return (
    <div className='body_wrapper'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Abonnement'
        description=''
      />
      <section className='sec_pad'>
        <div className='price_content price_content_two mt-20'>
          <PriceList clientPlans={clientPlans} />
        </div>
      </section>
      <Features />
      <Footer />
    </div>
  )
}

// export default connect(mapStateToProps, mapDispatchToProps)(Plans)
