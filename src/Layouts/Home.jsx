import React from 'react'

import Footer from '@/components/Footer/Footer'
import SectionAction from '@/components/Section/SectionAction'
import SectionPresentation from '@/components/Section/SectionPresentation'
import AdvantagesSection from '@/components/Service/AdvantagesSection'
import Testimonial from '@/components/Testimonial/Testimonial'
import CustomNavbar from '@/components/UI/CustomNavbar'
import HomeBannerWidget from '@/widgets/HomeBannerWidget'
import HomeBlogWidget from '@/widgets/HomeBlogWidget'

const Home = () => {
  return (
    <div className='body_wrapper'>
      <CustomNavbar
        mClass='menu_four hosting_menu'
        nClass='w_menu'
        slogo='sticky_logo'
      />
      <HomeBannerWidget />
      <AdvantagesSection />
      <SectionPresentation />
      <Testimonial />
      <SectionAction />
      <HomeBlogWidget />
      <Footer />
    </div>
  )
}

export default Home
