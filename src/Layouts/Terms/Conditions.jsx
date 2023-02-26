import React from 'react'

import ConditionsSection from './ConditionsSection'
import Footer from '../../components/Footer/Footer'
import Breadcrumb from '../../components/Section/Breadcrumb'
import CustomNavbar from '../../components/UI/CustomNavbar'

const Conditions = () => {
  return (
    <div className='body_wrapper'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area'
        title="Conditions Générale d'utilisation"
        // description="Charte Professionnelle"
      />
      <ConditionsSection />
      <Footer />
    </div>
  )
}
export default Conditions
