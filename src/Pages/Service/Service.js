import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import {
  mapStateToProps,
  mapDispatchToProps
} from '../ServiceOffer/mapToProps';
import CustomNavbar from '../../components/UI/CustomNavbar';
import Breadcrumb from '../../components/Section/Breadcrumb';
import Partner from '../../components/Section/Partner';
import FooterTwo from '../../components/Footer/FooterTwo';
// import ServiceData from '../components/Service/ServiceData';
import FooterData from 'src/components/Footer/FooterData';
import ServiceSection from 'src/components/Service/ServiceSection';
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
    <div className="body_wrapper">
      <CustomNavbar
        slogo="sticky_logo"
        mClass="menu_four"
        nClass="w_menu ml-auto mr-auto"
      />
      <Breadcrumb
        breadcrumbClass="breadcrumb_area big_area"
        imgName="breadcrumb/banner_bg.png"
        Ptitle="E-<b>service</b>"
        // Pdescription="Why I say old chap that is spiffing off his nut arse pear shaped plastered Jeffrey bodge barney some dodgy.!!"
      />
      <MainServiceSection clientPlans={clientPlans} />
      <FooterTwo FooterData={FooterData} />
    </div>
  );
};

export default connect(mapStateToProps, mapDispatchToProps)(Service);
