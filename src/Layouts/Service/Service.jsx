import React, { useEffect } from 'react'
import { connect } from 'react-redux'

import {
  mapStateToProps,
  mapDispatchToProps,
} from '@/stores/services/mapToProps'
import MainServiceSection from '@/widgets/ServiceWidget'

import Footer from '../../components/Footer/Footer'
import Breadcrumb from '../../components/Section/Breadcrumb'
import CustomNavbar from '../../components/UI/CustomNavbar'


const Service = ({ onFetchClientPlans, clientPlans }) => {
  useEffect(() => {
    onFetchClientPlans({
      type: 'client',
      orderBy: 'rank',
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
        breadcrumbClass='breadcrumb_area big_area'
        title='E-<b>services</b>'
      />
      <MainServiceSection clientPlans={clientPlans} />
      <Footer />
    </div>
  )
}

export default connect(mapStateToProps, mapDispatchToProps)(Service)
