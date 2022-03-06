import React from 'react'

import CustomNavbar from 'src/components/UI/CustomNavbar'
import AdvantagesSection from 'src/components/Service/AdvantagesSection'
import SectionAction from 'src/components/Section/SectionAction'
import Footer from 'src/components/Footer/Footer'

import SectionPresentation from 'src/components/Section/SectionPresentation'
import AdjectifSection from 'src/components/Service/AdjectifSection'
import Testimonial from 'src/components/Testimonial/Testimonial'
import HomeBlogWidget from 'src/widgets/HomeBlogWidget'
import HomeBannerWidget from 'src/widgets/HomeBannerWidget'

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
      <AdjectifSection />
      <Testimonial />
      <SectionAction />
      <HomeBlogWidget />
      <Footer />
    </div>
  )
}

export default Home
