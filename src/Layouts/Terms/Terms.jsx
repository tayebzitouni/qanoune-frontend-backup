import React from 'react'

import TermsSection from './TermsSection'
import Footer from '../../components/Footer/Footer'
import Breadcrumb from '../../components/Section/Breadcrumb'
import CustomNavbar from '../../components/UI/CustomNavbar'

const Terms = () => {
  return (
    <div className='body_wrapper'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title='Charte des Professionnels Partners'
        // title="Charte Professionnelle"
      />
      <TermsSection />
      <Footer />
    </div>
  )
}
export default Terms
