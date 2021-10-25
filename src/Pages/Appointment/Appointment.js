import React from 'react';
import CustomNavbar from 'src/components/UI/CustomNavbar';
import Breadcrumb from 'src/components/Section/Breadcrumb';
import CalendlySection from './CalendlySection';
import FooterTwo from 'src/components/Footer/FooterTwo';
import FooterData from 'src/components/Footer/FooterData';

const Appointment = () => (
  <div className="body_wrapper">
    <CustomNavbar
      slogo="sticky_logo"
      mClass="menu_four"
      nClass="w_menu ml-auto mr-auto"
    />
    <Breadcrumb
      breadcrumbClass="breadcrumb_area"
      imgName="breadcrumb/banner_bg.png"
      Ptitle="Appointment"
      Pdescription="Why I say old chap that is spiffing off his nut arse pear shaped plastered Jeffrey bodge barney some dodgy.!!"
    />
    <CalendlySection />
    <FooterTwo FooterData={FooterData} />
  </div>
);

export default Appointment;
