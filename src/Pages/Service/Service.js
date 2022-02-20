import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from '../ServiceOffer/mapToProps';
import CustomNavbar from '../../components/UI/CustomNavbar';
import Breadcrumb from '../../components/Section/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import FooterData from 'src/components/Footer/FooterData';
import MainServiceSection from 'src/components/Service/MainServices';

const Service = ({ onFetchClientPlans, clientPlans }) => {
  document.title = 'E-Services';

  useEffect(() => {
    onFetchClientPlans({
      type: 'client',
      orderBy: 'rank'
    });
  }, [onFetchClientPlans]);

  return (
    <div className='body_wrapper'>
      <CustomNavbar
        slogo='sticky_logo'
        mClass='menu_four'
        nClass='w_menu ml-auto mr-auto'
      />
      <Breadcrumb
        breadcrumbClass='breadcrumb_area big_area'
        imgName='breadcrumb/banner_bg.png'
        title='E-<b>service</b>'
      />
      <MainServiceSection clientPlans={clientPlans} />
      <Footer FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Service);
